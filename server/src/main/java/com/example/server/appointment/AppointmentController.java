package com.example.server.appointment;

import com.example.server.auth.Access;
import com.example.server.auth.Action;
import com.example.server.common.ListQuery;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@EnableScheduling
@RequestMapping("/appointments")
public class AppointmentController {

    private static final String PAGE_ID = "appointments";

    private final AppointmentService appointments;
    private final Access access;

    AppointmentController(AppointmentService appointments, Access access) {
        this.appointments = appointments;
        this.access = access;
    }

    @GetMapping("/options")
    AppointmentService.Options options() {
        access.require(PAGE_ID, Action.READ);
        return appointments.options();
    }

    @GetMapping
    ListQuery.Page<AppointmentService.Appointment> list(@RequestParam(required = false) String employeeId) {
        access.require(PAGE_ID, Action.READ);
        return appointments.list(employeeId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void create(@RequestBody Map<String, Object> body) {
        access.require(PAGE_ID, Action.CREATE);
        appointments.create(body);
    }

    @PostMapping("/{id}/cancel")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancel(@PathVariable String id) {
        access.require(PAGE_ID, Action.UPDATE);
        appointments.cancel(id);
    }
}
