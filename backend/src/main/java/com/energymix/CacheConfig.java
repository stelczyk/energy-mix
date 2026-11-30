package com.energymix;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Configuration;

// separate from BackendApplication, so slice tests (@WebMvcTest, @RestClientTest) don't require a cache manager
@Configuration
@EnableCaching
public class CacheConfig {
}
