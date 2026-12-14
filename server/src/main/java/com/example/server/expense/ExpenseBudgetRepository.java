package com.example.server.expense;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

interface ExpenseBudgetRepository extends JpaRepository<ExpenseBudget, ExpenseBudget.Key> {

    List<ExpenseBudget> findByBudgetYear(int budgetYear);
}
