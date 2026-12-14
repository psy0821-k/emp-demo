package com.example.server.expense;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;

/** 항목별 연간 예산 */
@Entity
@IdClass(ExpenseBudget.Key.class)
public class ExpenseBudget {

    record Key(int budgetYear, String category) {
    }

    @Id
    private int budgetYear;
    @Id
    private String category;
    private long amount;

    protected ExpenseBudget() {
    }

    ExpenseBudget(int budgetYear, String category, long amount) {
        this.budgetYear = budgetYear;
        this.category = category;
        this.amount = amount;
    }

    String getCategory() {
        return category;
    }

    long getAmount() {
        return amount;
    }
}
