package com.example.server.attendance;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/attendance")
public class AttendanceController {

    private static final String MINE = "attendance";
    private static final String SCHEDULE = "attendance-schedule";
    private static final String TEAM = "attendance-team";
    private static final String SETTINGS = "attendance-settings";

    private final AttendanceService attendance;
    private final Access access;

    AttendanceController(AttendanceService attendance, Access access) {
        this.attendance = attendance;
        this.access = access;
    }

    @GetMapping("/me")
    AttendanceViews.Mine mine(@RequestParam(required = false) String month) {
        access.require(MINE, Action.READ);
        return attendance.mine(me(), month);
    }

    @PostMapping("/clock-in")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void clockIn() {
        access.require(MINE, Action.CREATE);
        attendance.clockIn(me());
    }

    @PostMapping("/clock-out")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void clockOut() {
        access.require(MINE, Action.UPDATE);
        attendance.clockOut(me());
    }

    @GetMapping("/schedule")
    AttendanceViews.Schedule schedule(@RequestParam(required = false) String weekStart) {
        access.require(SCHEDULE, Action.READ);
        return attendance.schedule(weekStart);
    }

    @PutMapping("/schedule")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void setShift(@RequestBody Map<String, Object> body) {
        access.require(SCHEDULE, Action.UPDATE);
        attendance.setShift(body);
    }

    @GetMapping("/team")
    AttendanceViews.Team team(@RequestParam(required = false) String month) {
        access.require(TEAM, Action.READ);
        return attendance.team(month);
    }

    @PutMapping("/records/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void correct(@PathVariable String id, @RequestBody Map<String, Object> body) {
        access.require(TEAM, Action.UPDATE);
        attendance.correct(id, body);
    }

    @GetMapping("/settings")
    AttendanceViews.Settings settings() {
        access.requireAny(Action.READ, SETTINGS, MINE, SCHEDULE, TEAM);
        return attendance.settings();
    }

    @PutMapping("/settings")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void saveSettings(@RequestBody Map<String, Object> body) {
        access.require(SETTINGS, Action.UPDATE);
        attendance.saveSettings(body);
    }

    private Long me() {
        return access.currentAccount().getId();
    }
}
