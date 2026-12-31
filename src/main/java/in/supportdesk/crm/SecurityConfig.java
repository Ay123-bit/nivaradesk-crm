package in.supportdesk.crm;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.env.Environment;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, Environment environment) throws Exception {
        boolean dev = environment.matchesProfiles("dev");
        http.csrf(csrf -> csrf.disable());
        if (dev) {
            http.authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        } else {
            http.sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));
            http.authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/index.html", "/styles.css", "/app.js", "/favicon.ico").permitAll()
                .requestMatchers("/api/**").authenticated()
                .anyRequest().permitAll());
            http.httpBasic(Customizer.withDefaults());
        }
        return http.build();
    }

    @Bean
    @Profile("!dev")
    UserDetailsService userDetailsService(Environment environment, PasswordEncoder encoder) {
        String username = environment.getProperty("APP_USERNAME");
        String password = environment.getProperty("APP_PASSWORD");
        if (username == null || username.isBlank() || password == null || password.length() < 12)
            throw new IllegalStateException("Set APP_USERNAME and an APP_PASSWORD of at least 12 characters outside the dev profile.");
        return new InMemoryUserDetailsManager(User.withUsername(username).password(encoder.encode(password)).roles("AGENT").build());
    }

    @Bean
    PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }
}
