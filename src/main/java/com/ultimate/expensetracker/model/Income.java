package com.ultimate.expensetracker.model;

import jakarta.persistence.*;

@Entity
public class Income {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private double amount;

    public Long getId() { return id; }

    public double getAmount() { return amount; }

    public void setId(Long id) { this.id = id; }

    public void setAmount(double amount) { this.amount = amount; }
}