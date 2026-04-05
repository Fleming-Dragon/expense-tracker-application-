package com.ultimate.expensetracker.controller;

import com.ultimate.expensetracker.model.*;
import com.ultimate.expensetracker.repository.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@CrossOrigin("*")
public class ExpenseController {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Autowired
    private IncomeRepository incomeRepository;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/expenses")
    public Expense addExpense(@RequestBody Expense expense) {
        return expenseRepository.save(expense);
    }

    @GetMapping("/expenses")
    public List<Expense> getExpenses() {
        return expenseRepository.findAll();
    }

    @PostMapping("/income")
    public Income saveIncome(@RequestBody Income income) {
        return incomeRepository.save(income);
    }

    @GetMapping("/summary")
    public Map<String, Double> getSummary() {
        double totalExpense = expenseRepository.findAll()
                .stream().mapToDouble(Expense::getAmount).sum();

        double salary = incomeRepository.findAll()
                .stream().mapToDouble(Income::getAmount).sum();

        Map<String, Double> map = new HashMap<>();
        map.put("salary", salary);
        map.put("expense", totalExpense);
        map.put("remaining", salary - totalExpense);
        return map;
    }

    @GetMapping("/category-summary")
    public Map<String, Double> getCategorySummary() {
        List<Expense> list = expenseRepository.findAll();
        Map<String, Double> data = new HashMap<>();

        for (Expense e : list) {
            data.put(e.getCategory(),
                    data.getOrDefault(e.getCategory(), 0.0) + e.getAmount());
        }
        return data;
    }

    @PostMapping("/login")
    public Map<String, String> login(@RequestBody User user) {
        User u = userRepository.findByUsernameAndPassword(
                user.getUsername(), user.getPassword());

        Map<String, String> res = new HashMap<>();
        res.put("status", u != null ? "success" : "fail");
        return res;
    }
}