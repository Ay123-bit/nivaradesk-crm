package in.supportdesk.crm;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {
    private final CustomerRepository customers;
    public CustomerController(CustomerRepository customers) { this.customers = customers; }

    @GetMapping
    public List<Customer> list(@RequestParam(required = false) String q) {
        if (q == null || q.isBlank()) return customers.findAllByOrderByUpdatedAtDesc();
        String term = q.trim();
        return customers.findByNameContainingIgnoreCaseOrEmailContainingIgnoreCaseOrCompanyContainingIgnoreCaseOrderByUpdatedAtDesc(term, term, term);
    }

    @GetMapping("/{id}")
    public Customer get(@PathVariable Long id) { return find(id); }

    @PutMapping("/{id}")
    public Customer update(@PathVariable Long id, @Valid @RequestBody CustomerRequest request) {
        Customer customer = find(id);
        String email = request.email().trim().toLowerCase();
        if (customers.existsByEmailIgnoreCaseAndIdNot(email, id))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "A customer with this email already exists.");
        String lifecycle = request.lifecycle() == null ? "Active" : request.lifecycle();
        if (!List.of("Active", "At risk", "Inactive").contains(lifecycle))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Unsupported customer lifecycle.");
        customer.update(request.name().trim(), email, trimToNull(request.phone()), trimToNull(request.company()), trimToNull(request.notes()), lifecycle);
        return customers.save(customer);
    }

    private Customer find(Long id) { return customers.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND)); }
    private String trimToNull(String value) { return value == null || value.isBlank() ? null : value.trim(); }
    public record CustomerRequest(@NotBlank @Size(max = 160) String name, @NotBlank @Email @Size(max = 254) String email,
                                  @Size(max = 40) String phone, @Size(max = 160) String company,
                                  @Size(max = 3000) String notes, String lifecycle) {}
}
