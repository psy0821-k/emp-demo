package com.example.server.document;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 문서함. 파일은 버전별로 남긴다 */
@RestController
@RequestMapping("/documents")
@Transactional
public class DocumentController {

    private static final String PAGE_ID = "documents";
    /** base64는 원본보다 3분의 1쯤 길다(파일 1MB) */
    private static final int MAX_DATA_URL = 1024 * 1024 * 4 / 3 + 100;
    private static final Set<String> EXTENSIONS = Set.of("pdf", "png", "jpg", "jpeg", "doc", "docx", "xls", "xlsx", "ppt",
            "pptx", "hwp", "hwpx", "txt", "csv", "zip");
    private static final Pattern DATA_URL = Pattern.compile("data:[\\w.+/-]*;base64,[A-Za-z0-9+/=]*+");

    record Version(int version, String fileName, String note, String uploaderName, String uploadedAt) {
    }

    record Document(String id, String title, String category, int latestVersion, String fileName, String updatedAt,
            List<Version> versions) {
    }

    record Download(String fileName, String dataUrl) {
    }

    private record Upload(String fileName, String dataUrl, String note) {
    }

    private final JdbcClient jdbc;
    private final Access access;

    DocumentController(JdbcClient jdbc, Access access) {
        this.jdbc = jdbc;
        this.access = access;
    }

    /** 최근에 바뀐 문서부터 */
    @GetMapping
    ListQuery.Page<Document> list(@RequestParam(required = false) String q) {
        access.require(PAGE_ID, Action.READ);
        String needle = Inputs.trim(q).toLowerCase(Locale.ROOT);
        List<Document> items = jdbc.sql("select * from document order by id")
                .query((row, index) -> {
                    List<Version> versions = jdbc.sql("select * from document_version where document_id = ? order by version")
                            .param(row.getLong("id"))
                            .query((v, i) -> new Version(v.getInt("version"), v.getString("file_name"), v.getString("note"),
                                    v.getString("uploader_name"), v.getString("uploaded_at")))
                            .list();
                    Version latest = versions.getLast();
                    return new Document(row.getString("id"), row.getString("title"), row.getString("category"), latest.version(),
                            latest.fileName(), latest.uploadedAt(), versions);
                })
                .list()
                .stream()
                .filter(item -> (item.title() + " " + item.category()).toLowerCase(Locale.ROOT).contains(needle))
                .sorted(Comparator.comparing(Document::updatedAt).reversed())
                .toList();
        return new ListQuery.Page<>(items, items.size());
    }

    @GetMapping("/{id}/versions/{version}")
    Download download(@PathVariable String id, @PathVariable String version) {
        access.require(PAGE_ID, Action.READ);
        return Inputs.id(id)
                .flatMap(key -> jdbc.sql("select file_name, data_url from document_version "
                                + "where document_id = ? and version::text = ?")
                        .params(key, version)
                        .query((row, index) -> new Download(row.getString("file_name"), row.getString("data_url")))
                        .optional())
                .orElseThrow(() -> ApiException.notFound("파일을 찾을 수 없습니다."));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void add(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        String title = title(body);
        Upload upload = upload(body);
        Long id = jdbc.sql("insert into document (title, category) values (?, ?) returning id")
                .params(title, field(body, "category", 40))
                .query(Long.class)
                .single();
        addVersion(id, 1, upload);
    }

    @PostMapping("/{id}/versions")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void addVersion(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        // 버전 번호가 겹치지 않게 문서를 잠근다
        Long key = lock(id);
        Upload upload = upload(body);
        int latest = jdbc.sql("select max(version) from document_version where document_id = ?")
                .param(key)
                .query(Integer.class)
                .single();
        addVersion(key, latest + 1, upload);
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void edit(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        Long key = lock(id);
        jdbc.sql("update document set title = ?, category = ? where id = ?")
                .params(title(body), field(body, "category", 40), key)
                .update();
    }

    private Long lock(String id) {
        return Inputs.id(id)
                .flatMap(key -> jdbc.sql("select id from document where id = ? for update").param(key).query(Long.class)
                        .optional())
                .orElseThrow(() -> ApiException.notFound("문서를 찾을 수 없습니다."));
    }

    private void addVersion(Long documentId, int version, Upload upload) {
        jdbc.sql("insert into document_version (document_id, version, file_name, data_url, note, uploader_name, uploaded_at) "
                        + "values (?, ?, ?, ?, ?, ?, ?)")
                .params(documentId, version, upload.fileName(), upload.dataUrl(), upload.note(),
                        access.currentAccount().getName(), LocalDate.now())
                .update();
    }

    private static Upload upload(Map<String, Object> body) {
        String fileName = field(body, "fileName", 120);
        String dataUrl = Inputs.text(body, "dataUrl");
        String extension = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase(Locale.ROOT);
        if (!EXTENSIONS.contains(extension)) {
            throw ApiException.badRequest("올릴 수 없는 파일 형식입니다.");
        }
        if (dataUrl.length() > MAX_DATA_URL) {
            throw ApiException.badRequest("파일은 1MB까지 올릴 수 있습니다.");
        }
        if (!DATA_URL.matcher(dataUrl).matches()) {
            throw ApiException.badRequest("파일을 읽을 수 없습니다.");
        }
        return new Upload(fileName, dataUrl, field(body, "note", 200));
    }

    private static String title(Map<String, Object> body) {
        String title = field(body, "title", 100);
        if (title.isEmpty()) {
            throw ApiException.badRequest("제목을 입력해 주세요.");
        }
        return title;
    }

    private static String field(Map<String, Object> body, String key, int max) {
        return Inputs.limit(Inputs.text(body, key), max);
    }
}
