package com.example.server.item;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CategoryService {

    private static final int NAME_MAX = 30;

    public record View(String id, String parentId, String name, boolean active, long itemCount) {
    }

    private final CategoryRepository categories;
    private final ItemRepository items;

    public CategoryService(CategoryRepository categories, ItemRepository items) {
        this.categories = categories;
        this.items = items;
    }

    /** 목록의 순서가 화면의 순서이므로 트리 순서로 펼친다 */
    @Transactional(readOnly = true)
    public List<View> list() {
        Map<Long, List<Category>> children = new HashMap<>();
        sorted().forEach(item -> children.computeIfAbsent(item.getParentId(), key -> new ArrayList<>()).add(item));
        List<View> result = new ArrayList<>();
        append(null, children, result);
        return result;
    }

    View create(Map<String, Object> body) {
        String name = Names.read(body, NAME_MAX);
        Long parentId = null;
        if (body.get("parentId") != null) {
            Category parent = find(Inputs.text(body, "parentId"), "상위 분류를 찾을 수 없습니다.");
            if (!parent.isActive()) {
                throw ApiException.conflict("폐지한 분류 아래에는 만들 수 없습니다.");
            }
            parentId = parent.getId();
        }
        checkDuplicate(parentId, name, null);
        int sortOrder = childrenOf(parentId, null).stream().mapToInt(Category::getSortOrder).max().orElse(-1) + 1;
        return toView(categories.save(new Category(parentId, name, sortOrder)));
    }

    View rename(String id, Map<String, Object> body) {
        Category category = find(id);
        if (!category.isActive()) {
            throw ApiException.conflict("폐지한 분류는 수정할 수 없습니다.");
        }
        String name = Names.read(body, NAME_MAX);
        checkDuplicate(category.getParentId(), name, category.getId());
        category.rename(name);
        return toView(category);
    }

    /** `index`는 옮기는 분류를 뺀 새 부모의 자식 중 위치다 */
    void move(String id, Map<String, Object> body) {
        Category category = find(id);
        Object rawParent = body.get("parentId");
        boolean isValidIndex = body.get("index") instanceof Integer value && value >= 0;
        if ((rawParent != null && !(rawParent instanceof String)) || !isValidIndex) {
            throw ApiException.badRequest("이동할 위치를 확인해 주세요.");
        }
        if (!category.isActive()) {
            throw ApiException.conflict("폐지한 분류는 옮길 수 없습니다.");
        }
        Long parentId = null;
        if (rawParent != null) {
            Category parent = find(Inputs.text(body, "parentId"), "상위 분류를 찾을 수 없습니다.");
            if (!parent.isActive()) {
                throw ApiException.conflict("폐지한 분류 아래로는 옮길 수 없습니다.");
            }
            checkNotDescendant(category, parent);
            parentId = parent.getId();
        }
        List<Category> siblings = childrenOf(parentId, category.getId());
        siblings.add(Math.min((Integer) body.get("index"), siblings.size()), category);
        for (int order = 0; order < siblings.size(); order++) {
            siblings.get(order).place(parentId, order);
        }
    }

    View setActive(String id, Map<String, Object> body) {
        Category category = find(id);
        boolean active = Inputs.active(body);
        if (!active && items.existsByCategoryIdAndActiveTrue(category.getId())) {
            throw ApiException.conflict("사용 중인 품목이 있어 폐지할 수 없습니다.");
        }
        category.changeActive(active);
        return toView(category);
    }

    private void checkNotDescendant(Category category, Category parent) {
        for (Category up = parent; up != null;
                up = up.getParentId() == null ? null : categories.findById(up.getParentId()).orElse(null)) {
            if (up.getId().equals(category.getId())) {
                throw ApiException.conflict("자기 자신이나 하위 분류 아래로는 옮길 수 없습니다.");
            }
        }
    }

    private void append(Long parentId, Map<Long, List<Category>> children, List<View> result) {
        for (Category category : children.getOrDefault(parentId, List.of())) {
            result.add(toView(category));
            append(category.getId(), children, result);
        }
    }

    private List<Category> sorted() {
        return categories.findAll().stream()
                .sorted(Comparator.comparingInt(Category::getSortOrder).thenComparing(Category::getId))
                .toList();
    }

    private List<Category> childrenOf(Long parentId, Long exceptId) {
        return new ArrayList<>(sorted().stream()
                .filter(item -> Objects.equals(item.getParentId(), parentId) && !item.getId().equals(exceptId))
                .toList());
    }

    private void checkDuplicate(Long parentId, String name, Long exceptId) {
        if (childrenOf(parentId, exceptId).stream().anyMatch(item -> item.getName().equals(name))) {
            throw ApiException.conflict("같은 위치에 같은 이름의 분류가 있습니다.", Map.of("name", "이미 있는 이름입니다."));
        }
    }

    private Category find(String id) {
        return find(id, "분류를 찾을 수 없습니다.");
    }

    private Category find(String id, String message) {
        return Inputs.id(id).flatMap(categories::findById).orElseThrow(() -> ApiException.notFound(message));
    }

    private View toView(Category category) {
        Long parentId = category.getParentId();
        return new View(String.valueOf(category.getId()), parentId == null ? null : String.valueOf(parentId), category.getName(),
                category.isActive(), items.countByCategoryId(category.getId()));
    }
}
