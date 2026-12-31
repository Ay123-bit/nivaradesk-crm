package in.supportdesk.crm;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "customers", indexes = {
    @Index(name = "idx_customers_email", columnList = "email", unique = true),
    @Index(name = "idx_customers_name", columnList = "name")
})
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) public Long id;
    @Column(nullable = false, length = 160) public String name;
    @Column(nullable = false, length = 254) public String email;
    @Column(length = 40) public String phone;
    @Column(length = 160) public String company;
    @Column(length = 3000) public String notes;
    @Column(nullable = false, length = 30) public String lifecycle = "Active";
    @Column(nullable = false) public LocalDateTime createdAt;
    @Column(nullable = false) public LocalDateTime updatedAt;

    protected Customer() {}
    public Customer(String name, String email, String phone, String company) {
        this.name = name; this.email = email; this.phone = phone; this.company = company;
        this.createdAt = LocalDateTime.now(); this.updatedAt = this.createdAt;
    }
    public void update(String name, String email, String phone, String company, String notes, String lifecycle) {
        this.name = name; this.email = email; this.phone = phone; this.company = company;
        this.notes = notes; this.lifecycle = lifecycle; this.updatedAt = LocalDateTime.now();
    }
}
