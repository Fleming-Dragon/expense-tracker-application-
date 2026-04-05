package com.ultimate.expensetracker.repository;

import com.ultimate.expensetracker.model.Income;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncomeRepository extends JpaRepository<Income, Long> {
}