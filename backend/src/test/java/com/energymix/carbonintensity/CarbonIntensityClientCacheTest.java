package com.energymix.carbonintensity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.autoconfigure.ImportAutoConfiguration;
import org.springframework.boot.cache.autoconfigure.CacheAutoConfiguration;
import org.springframework.boot.restclient.test.autoconfigure.RestClientTest;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;

import java.time.Instant;

import static org.springframework.test.web.client.ExpectedCount.once;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

@RestClientTest(CarbonIntensityClient.class)
@ImportAutoConfiguration(CacheAutoConfiguration.class)
@EnableCaching
class CarbonIntensityClientCacheTest {

    private static final Instant FROM = Instant.parse("2026-11-27T00:00:00Z");
    private static final Instant TO = Instant.parse("2026-11-27T00:30:00Z");

    @Autowired
    CarbonIntensityClient client;

    @Autowired
    MockRestServiceServer server;

    @Test
    void shouldCallApiOnce_whenSameRangeRequestedTwice() {
        // given - the server accepts exactly ONE request
        server.expect(once(), requestTo("https://api.carbonintensity.org.uk/generation/2026-11-27T00:00:00Z/2026-11-27T00:30:00Z"))
                .andRespond(withSuccess("""
                        {"data":[{"from":"2026-11-27T00:00Z","to":"2026-11-27T00:30Z",
                          "generationmix":[{"fuel":"wind","perc":60.0}]}]}
                        """, MediaType.APPLICATION_JSON));

        // when
        client.getGeneration(FROM, TO);
        client.getGeneration(FROM, TO);

        // then - fails if the second call reached the API
        server.verify();
    }
}
