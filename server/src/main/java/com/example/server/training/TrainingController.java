package com.example.server.training;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/trainings")
public class TrainingController {

    private static final String PAGE_ID = "trainings";
    private static final String STATUS_PAGE_ID = "training-status";

    private final TrainingService trainings;
    private final Access access;

    TrainingController(TrainingService trainings, Access access) {
        this.trainings = trainings;
        this.access = access;
    }

    @GetMapping("/options")
    TrainingService.Options options() {
        access.require(PAGE_ID, Action.READ);
        return trainings.options();
    }

    @GetMapping("/missing")
    TrainingService.MissingList missing() {
        access.require(STATUS_PAGE_ID, Action.READ);
        return trainings.missing();
    }

    @GetMapping
    TrainingService.Courses courses() {
        access.requireAny(Action.READ, PAGE_ID, STATUS_PAGE_ID);
        return trainings.courses();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void addCourse(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        trainings.addCourse(body);
    }

    @PostMapping("/{id}/enrollments")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void enroll(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        trainings.enroll(id, body);
    }

    @PostMapping("/{id}/enrollments/{enrollmentId}/{action}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void decide(@PathVariable String id, @PathVariable String enrollmentId, @PathVariable String action) {
        access.require(PAGE_ID, Action.UPDATE);
        trainings.decide(id, enrollmentId, List.of("approve", "reject", "complete").contains(action) ? action : "");
    }
}
