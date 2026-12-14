package com.example.server.approval;

import java.time.LocalDate;

record ApprovalInput(String form, String title, String content, Leave leave, Expense expense) {

    record Leave(String type, LocalDate startDate, LocalDate endDate) {
    }

    record Expense(LocalDate usedAt, long amount, String category, String receiptName, String receiptData) {
    }
}
