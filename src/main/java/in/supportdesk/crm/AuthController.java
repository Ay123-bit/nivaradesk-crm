package in.supportdesk.crm;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import java.util.List;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @GetMapping("/me")
    public CurrentUser currentUser(Authentication authentication) {
        return new CurrentUser(authentication.getName(), authentication.getAuthorities().stream().map(a -> a.getAuthority()).toList());
    }
    public record CurrentUser(String username, List<String> roles) {}
}
