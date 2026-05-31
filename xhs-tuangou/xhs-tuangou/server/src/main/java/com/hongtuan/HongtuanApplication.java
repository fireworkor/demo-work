package com.hongtuan;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class HongtuanApplication {
    public static void main(String[] args) {
        SpringApplication.run(HongtuanApplication.class, args);
    }
}
