package com.example.server.item;

import com.example.server.common.ApiException;
import com.example.server.common.Inputs;
import com.example.server.common.ListQuery;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ItemService {

    private static final List<String> SORT_KEYS = List.of("itemCode", "name", "categoryName", "type", "buyPrice", "sellPrice");
    private static final List<String> TYPES = List.of("goods", "product", "material", "supply");
    private static final long MAX_PRICE = 999_999_999_999L;

    private final ItemRepository items;
    private final CategoryRepository categories;
    private final UnitRepository units;

    public ItemService(ItemRepository items, CategoryRepository categories, UnitRepository units) {
        this.items = items;
        this.categories = categories;
        this.units = units;
    }

    /** 품목은 수가 많지 않아 읽어서 거른다. 수천 건을 넘기면 DB 질의로 바꾼다 */
    @Transactional(readOnly = true)
    public ListQuery.Page<ItemView> list(Map<String, String> params) {
        ListQuery query = ListQuery.of(params, SORT_KEYS);
        String type = params.get("type");
        if (type != null && !TYPES.contains(type)) {
            throw ApiException.badRequest("요청 조건을 확인해 주세요.");
        }
        Function<Item, ItemView> toView = viewer();
        // 최근 등록순이 기본이고, 정렬해도 같은 값끼리는 이 순서를 지킨다
        List<ItemView> rows = items.findAll(Sort.by(Sort.Direction.DESC, "id")).stream()
                .map(toView)
                .filter(row -> query.active() == null || row.active() == query.active())
                .filter(row -> type == null || row.type().equals(type))
                .filter(row -> query.matches(row.name(), row.itemCode(), row.spec()))
                .toList();
        if (query.sort() != null) {
            Comparator<ItemView> order = switch (query.sort()) {
                case "itemCode" -> Comparator.comparing(ItemView::itemCode, ListQuery::compareText);
                case "categoryName" -> Comparator.comparing(ItemView::categoryName, ListQuery::compareText);
                case "type" -> Comparator.comparing(ItemView::type, ListQuery::compareText);
                case "buyPrice" -> Comparator.comparingLong(ItemView::buyPrice);
                case "sellPrice" -> Comparator.comparingLong(ItemView::sellPrice);
                default -> Comparator.comparing(ItemView::name, ListQuery::compareText);
            };
            rows = rows.stream().sorted(query.isDescending() ? order.reversed() : order).toList();
        }
        return query.slice(rows);
    }

    @Transactional(readOnly = true)
    public ItemView get(String id) {
        return viewer().apply(find(id));
    }

    ItemView create(Map<String, Object> body) {
        Item item = items.save(Item.register(read(body, null)));
        item.assignCode();
        return viewer().apply(item);
    }

    ItemView update(String id, Map<String, Object> body) {
        Item item = find(id);
        if (!item.isActive()) {
            throw ApiException.conflict("폐지한 품목은 수정할 수 없습니다.");
        }
        item.apply(read(body, item));
        return viewer().apply(item);
    }

    ItemView setActive(String id, Map<String, Object> body) {
        Item item = find(id);
        item.changeActive(Inputs.active(body));
        return viewer().apply(item);
    }

    private Item find(String id) {
        return Inputs.id(id)
                .flatMap(items::findById)
                .orElseThrow(() -> ApiException.notFound("품목을 찾을 수 없습니다."));
    }

    private Function<Item, ItemView> viewer() {
        Map<Long, Category> categoryById = categories.findAll().stream()
                .collect(Collectors.toMap(Category::getId, Function.identity()));
        Map<Long, String> unitNames = units.findAll().stream().collect(Collectors.toMap(Unit::getId, Unit::getName));
        return item -> item.toView(path(item.getCategoryId(), categoryById), unitNames.getOrDefault(item.getUnitId(), ""));
    }

    private static String path(Long categoryId, Map<Long, Category> categoryById) {
        List<String> names = new ArrayList<>();
        for (Category category = categoryById.get(categoryId); category != null && names.size() <= categoryById.size();
                category = categoryById.get(category.getParentId())) {
            names.addFirst(category.getName());
        }
        return String.join(" > ", names);
    }

    /** 분류와 단위는 있고 사용 중이어야 한다. 수정할 때 지금 값 그대로면 이미 폐지됐어도 허용한다 */
    private ItemInput read(Map<String, Object> body, Item current) {
        Map<String, String> errors = new LinkedHashMap<>();
        String name = Inputs.text(body, "name");
        if (name.isEmpty()) {
            errors.put("name", "품목명을 입력해 주세요.");
        } else if (Inputs.length(name) > 50) {
            errors.put("name", "50자 이하로 입력해 주세요.");
        }
        String spec = Inputs.text(body, "spec");
        if (Inputs.length(spec) > 100) {
            errors.put("spec", "100자 이하로 입력해 주세요.");
        }
        String memo = Inputs.text(body, "memo");
        if (Inputs.length(memo) > 200) {
            errors.put("memo", "200자 이하로 입력해 주세요.");
        }
        String type = Inputs.text(body, "type");
        if (!TYPES.contains(type)) {
            errors.put("type", "유형을 선택해 주세요.");
        }
        Category category = Inputs.id(Inputs.text(body, "categoryId"))
                .flatMap(categories::findById)
                .filter(found -> found.isActive() || (current != null && found.getId().equals(current.getCategoryId())))
                .orElse(null);
        if (category == null) {
            errors.put("categoryId", "사용할 수 있는 분류를 선택해 주세요.");
        }
        Unit unit = Inputs.id(Inputs.text(body, "unitId"))
                .flatMap(units::findById)
                .filter(found -> found.isActive() || (current != null && found.getId().equals(current.getUnitId())))
                .orElse(null);
        if (unit == null) {
            errors.put("unitId", "사용할 수 있는 단위를 선택해 주세요.");
        }
        long buyPrice = price(body, "buyPrice", errors);
        long sellPrice = price(body, "sellPrice", errors);
        if (!errors.isEmpty()) {
            throw ApiException.invalidFields(errors);
        }
        return new ItemInput(name, category.getId(), type, spec, unit.getId(), buyPrice, sellPrice,
                Boolean.TRUE.equals(body.get("stockManaged")), memo);
    }

    private static long price(Map<String, Object> body, String key, Map<String, String> errors) {
        if (body.get(key) instanceof Number number) {
            double value = number.doubleValue();
            if (value == Math.floor(value) && value >= 0 && value <= MAX_PRICE) {
                return number.longValue();
            }
        }
        errors.put(key, "0 이상의 정수로 입력해 주세요.");
        return 0;
    }
}
