package com.example.server.board;

import com.example.server.auth.Access;
import com.example.server.auth.Account;
import com.example.server.auth.Action;
import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.time.LocalDate;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** 게시판. 수정은 본인만, 삭제는 본인과 관리자, 고정은 관리자만 한다 */
@RestController
@RequestMapping("/board")
@Transactional
public class BoardController {

    private static final String PAGE_ID = "board";
    private static final String ADMIN_ROLE = "ADMIN";

    record Summary(String id, String title, String authorName, String createdAt, boolean pinned, int commentCount) {
    }

    record Comment(String id, String body, String authorName, String createdAt, boolean canDelete) {
    }

    record Post(String id, String title, String body, String authorName, String createdAt, boolean pinned, boolean canEdit,
            boolean canDelete, boolean canPin, List<Comment> comments) {
    }

    private record Content(String title, String body) {
    }

    private final JdbcClient jdbc;
    private final Access access;

    BoardController(JdbcClient jdbc, Access access) {
        this.jdbc = jdbc;
        this.access = access;
    }

    /** 고정 글이 먼저, 나머지는 나중에 쓴 글부터 */
    @GetMapping
    ListQuery.Page<Summary> list(@RequestParam(required = false) String keyword) {
        access.require(PAGE_ID, Action.READ);
        String needle = Inputs.trim(keyword).toLowerCase(Locale.ROOT);
        List<Summary> items = jdbc.sql("select p.*, (select count(*) from post_comment c where c.post_id = p.id) as comment_count "
                        + "from post p where position(? in lower(p.title || chr(10) || p.body)) > 0 or ? = '' "
                        + "order by p.pinned desc, p.id desc")
                .params(needle, needle)
                .query((row, index) -> new Summary(row.getString("id"), row.getString("title"), row.getString("author_name"),
                        row.getString("created_at"), row.getBoolean("pinned"), row.getInt("comment_count")))
                .list();
        return new ListQuery.Page<>(items, items.size());
    }

    @GetMapping("/{id}")
    Post get(@PathVariable String id) {
        access.require(PAGE_ID, Action.READ);
        Account me = access.currentAccount();
        boolean isAdmin = isAdmin(me);
        Long key = postId(id);
        List<Comment> comments = jdbc.sql("select * from post_comment where post_id = ? order by id")
                .param(key)
                .query((row, index) -> new Comment(row.getString("id"), row.getString("body"), row.getString("author_name"),
                        row.getString("created_at"), isAdmin || row.getLong("author_id") == me.getId()))
                .list();
        return jdbc.sql("select * from post where id = ?")
                .param(key)
                .query((row, index) -> {
                    boolean isMine = row.getLong("author_id") == me.getId();
                    return new Post(row.getString("id"), row.getString("title"), row.getString("body"),
                            row.getString("author_name"), row.getString("created_at"), row.getBoolean("pinned"), isMine,
                            isMine || isAdmin, isAdmin, comments);
                })
                .single();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void add(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        Content content = content(body);
        Account me = access.currentAccount();
        jdbc.sql("insert into post (title, body, author_id, author_name, created_at) values (?, ?, ?, ?, ?)")
                .params(content.title(), content.body(), me.getId(), me.getName(), LocalDate.now())
                .update();
    }

    @PutMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void edit(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        Long key = postId(id);
        if (!authorOfPost(key).equals(access.currentAccount().getId())) {
            throw forbidden("본인의 글만 고칠 수 있습니다.");
        }
        Content content = content(body);
        jdbc.sql("update post set title = ?, body = ? where id = ?").params(content.title(), content.body(), key).update();
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable String id) {
        access.require(PAGE_ID, Action.DELETE);
        Long key = postId(id);
        requireOwnerOrAdmin(authorOfPost(key), "본인의 글만 지울 수 있습니다.");
        jdbc.sql("delete from post where id = ?").param(key).update();
    }

    @PostMapping("/{id}/pin")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void pin(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.UPDATE);
        Long key = postId(id);
        if (!isAdmin(access.currentAccount())) {
            throw forbidden("관리자만 고정할 수 있습니다.");
        }
        jdbc.sql("update post set pinned = ? where id = ?").params(Boolean.TRUE.equals(body.get("pinned")), key).update();
    }

    @PostMapping("/{id}/comments")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void addComment(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        Long key = postId(id);
        String text = Inputs.limit(Inputs.text(body, "body"), 500);
        if (text.isEmpty()) {
            throw ApiException.badRequest("댓글을 입력해 주세요.");
        }
        Account me = access.currentAccount();
        jdbc.sql("insert into post_comment (post_id, body, author_id, author_name, created_at) values (?, ?, ?, ?, ?)")
                .params(key, text, me.getId(), me.getName(), LocalDate.now())
                .update();
    }

    @DeleteMapping("/{id}/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteComment(@PathVariable String id, @PathVariable String commentId) {
        access.require(PAGE_ID, Action.DELETE);
        Long key = postId(id);
        Long comment = Inputs.id(commentId).orElse(0L);
        Long author = jdbc.sql("select author_id from post_comment where id = ? and post_id = ?")
                .params(comment, key)
                .query(Long.class)
                .optional()
                .orElseThrow(() -> ApiException.notFound("댓글을 찾을 수 없습니다."));
        requireOwnerOrAdmin(author, "본인의 댓글만 지울 수 있습니다.");
        jdbc.sql("delete from post_comment where id = ?").param(comment).update();
    }

    /** 있는 글의 id */
    private Long postId(String id) {
        return Inputs.id(id)
                .flatMap(key -> jdbc.sql("select id from post where id = ?").param(key).query(Long.class).optional())
                .orElseThrow(() -> ApiException.notFound("글을 찾을 수 없습니다."));
    }

    private Long authorOfPost(Long id) {
        return jdbc.sql("select author_id from post where id = ?").param(id).query(Long.class).single();
    }

    private void requireOwnerOrAdmin(Long authorId, String message) {
        Account me = access.currentAccount();
        if (!authorId.equals(me.getId()) && !isAdmin(me)) {
            throw forbidden(message);
        }
    }

    private static boolean isAdmin(Account account) {
        return account.getRoleId().equals(ADMIN_ROLE);
    }

    private static ApiException forbidden(String message) {
        return new ApiException(HttpStatus.FORBIDDEN, message);
    }

    private static Content content(Map<String, Object> body) {
        String title = Inputs.limit(Inputs.text(body, "title"), 100);
        String text = Inputs.limit(Inputs.text(body, "body"), 4000);
        if (title.isEmpty() || text.isEmpty()) {
            throw ApiException.badRequest("제목과 내용을 입력해 주세요.");
        }
        return new Content(title, text);
    }
}
