package com.hongtuan.entity;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
@Table(name = "ht_category")
public class Category {

    @Id
    @Column(length = 32)
    private String id;

    @Column(nullable = false, length = 32)
    private String name;

    @Column(nullable = false, length = 16)
    private String icon;

    @Column(nullable = false, length = 16)
    private String color;

    @Column(nullable = false)
    private Integer sort = 0;
}
