package com.example.server.contract;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import com.example.server.partner.Partner;
import com.example.server.partner.PartnerRepository;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ContractService {

    private static final int EXPIRING_DAYS = 30;
    private static final long MAX_AMOUNT = 999_999_999_999L;
    /** data 주소의 최대 길이(약 1MB 파일) */
    private static final int MAX_DATA_URL = 1_400_000;

    record Named(String id, String name) {
    }

    record Options(List<Named> partners) {
    }

    record Period(String startDate, String endDate, long amount, String renewedAt) {
    }

    /** 파일 내용은 내려받을 때만 보낸다 */
    public record Contract(String id, String title, String partnerId, String partnerName, String startDate, String endDate,
            long amount, String memo, String terminatedAt, List<Period> history, String status, String fileName) {
    }

    record Attachment(String fileName, String dataUrl) {
    }

    private final JdbcClient jdbc;
    private final PartnerRepository partners;

    ContractService(JdbcClient jdbc, PartnerRepository partners) {
        this.jdbc = jdbc;
        this.partners = partners;
    }

    @Transactional(readOnly = true)
    Options options() {
        return new Options(partners.findAll(Sort.by("id")).stream()
                .filter(Partner::isActive)
                .map(partner -> new Named(String.valueOf(partner.getId()), partner.getName()))
                .toList());
    }

    /** 종료일이 가까운 것부터 */
    @Transactional(readOnly = true)
    public ListQuery.Page<Contract> list() {
        List<Contract> items = jdbc.sql("select * from contract order by end_date, id").query(this::read).list();
        return new ListQuery.Page<>(items, items.size());
    }

    @Transactional(readOnly = true)
    Contract get(String id) {
        return Inputs.id(id)
                .flatMap(key -> jdbc.sql("select * from contract where id = ?").param(key).query(this::read).optional())
                .orElseThrow(() -> ApiException.notFound("계약을 찾을 수 없습니다."));
    }

    @Transactional(readOnly = true)
    Attachment attachment(String id) {
        return Inputs.id(id)
                .flatMap(key -> jdbc.sql("select file_name, data_url from contract where id = ? and data_url is not null")
                        .param(key)
                        .query((row, index) -> new Attachment(row.getString("file_name"), row.getString("data_url")))
                        .optional())
                .orElseThrow(() -> ApiException.notFound("파일을 찾을 수 없습니다."));
    }

    /** id가 null이면 새로 만들고, 아니면 고친다 */
    void save(String id, Map<String, Object> body) {
        Contract current = id == null ? null : editable(id);
        String title = field(body, "title", 60);
        String partnerId = Inputs.text(body, "partnerId");
        Partner partner = Inputs.id(partnerId)
                .flatMap(partners::findById)
                .filter(row -> row.isActive() || current != null && partnerId.equals(current.partnerId()))
                .orElse(null);
        LocalDate startDate = Inputs.date(Inputs.text(body, "startDate")).orElse(null);
        LocalDate endDate = Inputs.date(Inputs.text(body, "endDate")).orElse(null);
        if (title.isEmpty()) {
            throw ApiException.badRequest("계약명을 입력해 주세요.");
        }
        if (partner == null) {
            throw ApiException.badRequest("거래처를 골라 주세요.");
        }
        if (startDate == null || endDate == null || endDate.isBefore(startDate)) {
            throw ApiException.badRequest("계약 기간을 확인해 주세요.");
        }
        long amount = amount(body);
        String memo = field(body, "memo", 200);
        if (current == null) {
            jdbc.sql("insert into contract (title, partner_id, partner_name, start_date, end_date, amount, memo) "
                            + "values (?, ?, ?, ?, ?, ?, ?)")
                    .params(title, partner.getId(), partner.getName(), startDate, endDate, amount, memo)
                    .update();
        } else {
            jdbc.sql("update contract set title = ?, partner_id = ?, partner_name = ?, start_date = ?, end_date = ?, "
                            + "amount = ?, memo = ? where id = ?")
                    .params(title, partner.getId(), partner.getName(), startDate, endDate, amount, memo, Long.valueOf(current.id()))
                    .update();
        }
    }

    /** 새 기간은 이전 종료일 다음 날부터. 이전 기간은 이력에 남긴다 */
    void renew(String id, Map<String, Object> body) {
        Contract contract = editable(id);
        LocalDate previousEnd = LocalDate.parse(contract.endDate());
        LocalDate endDate = Inputs.date(Inputs.text(body, "endDate"))
                .filter(date -> date.isAfter(previousEnd))
                .orElseThrow(() -> ApiException.badRequest("새 종료일은 지금 종료일보다 뒤여야 합니다."));
        long amount = amount(body);
        Long key = Long.valueOf(contract.id());
        jdbc.sql("insert into contract_history (contract_id, start_date, end_date, amount, renewed_at) values (?, ?, ?, ?, ?)")
                .params(key, LocalDate.parse(contract.startDate()), previousEnd, contract.amount(), LocalDate.now())
                .update();
        jdbc.sql("update contract set start_date = ?, end_date = ?, amount = ? where id = ?")
                .params(previousEnd.plusDays(1), endDate, amount, key)
                .update();
    }

    void terminate(String id) {
        jdbc.sql("update contract set terminated_at = ? where id = ?")
                .params(LocalDate.now(), Long.valueOf(editable(id).id()))
                .update();
    }

    void attach(String id, Map<String, Object> body) {
        Contract contract = editable(id);
        String fileName = field(body, "fileName", 100);
        String dataUrl = Inputs.text(body, "dataUrl");
        if (fileName.isEmpty() || !dataUrl.startsWith("data:") || dataUrl.length() > MAX_DATA_URL) {
            throw ApiException.badRequest("파일을 확인해 주세요.");
        }
        jdbc.sql("update contract set file_name = ?, data_url = ? where id = ?")
                .params(fileName, dataUrl, Long.valueOf(contract.id()))
                .update();
    }

    /** 바꿀 수 있는(해지하지 않은) 계약. 동시에 갱신하지 않게 잠근다 */
    private Contract editable(String id) {
        Inputs.id(id).ifPresent(key -> jdbc.sql("select id from contract where id = ? for update").param(key)
                .query(Long.class).optional());
        Contract contract = get(id);
        if (!contract.terminatedAt().isEmpty()) {
            throw ApiException.conflict("해지한 계약은 바꿀 수 없습니다.");
        }
        return contract;
    }

    /** 날짜로 계산한 상태. 종료일 30일 전부터 만료 예정이다 */
    private static String status(String terminatedAt, LocalDate start, LocalDate end) {
        LocalDate today = LocalDate.now();
        if (!terminatedAt.isEmpty()) {
            return "terminated";
        }
        if (today.isBefore(start)) {
            return "upcoming";
        }
        if (today.isAfter(end)) {
            return "expired";
        }
        return today.plusDays(EXPIRING_DAYS).isBefore(end) ? "active" : "expiring";
    }

    private static long amount(Map<String, Object> body) {
        return Inputs.whole(body.get("amount"), 0, MAX_AMOUNT)
                .orElseThrow(() -> ApiException.badRequest("계약 금액을 확인해 주세요."));
    }

    private static String field(Map<String, Object> body, String key, int max) {
        return Inputs.limit(Inputs.text(body, key), max);
    }

    private Contract read(ResultSet row, int index) throws SQLException {
        List<Period> history = jdbc.sql("select * from contract_history where contract_id = ? order by id")
                .param(row.getLong("id"))
                .query((period, i) -> new Period(period.getString("start_date"), period.getString("end_date"),
                        period.getLong("amount"), period.getString("renewed_at")))
                .list();
        LocalDate start = row.getObject("start_date", LocalDate.class);
        LocalDate end = row.getObject("end_date", LocalDate.class);
        String terminatedAt = Inputs.trim(row.getString("terminated_at"));
        return new Contract(row.getString("id"), row.getString("title"), row.getString("partner_id"),
                row.getString("partner_name"), start.toString(), end.toString(), row.getLong("amount"), row.getString("memo"),
                terminatedAt, history, status(terminatedAt, start, end), row.getString("file_name"));
    }
}
