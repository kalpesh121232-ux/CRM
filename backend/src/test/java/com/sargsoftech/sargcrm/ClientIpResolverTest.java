package com.sargsoftech.sargcrm;

import com.sargsoftech.sargcrm.service.ClientIpResolver;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

import static org.assertj.core.api.Assertions.assertThat;

class ClientIpResolverTest {

    @Test
    void ignoresForwardedAddressFromAnUntrustedPeer() {
        ClientIpResolver resolver = new ClientIpResolver("");
        MockHttpServletRequest request = request("192.0.2.20");
        request.addHeader("X-Forwarded-For", "198.51.100.10");

        assertThat(resolver.resolve(request)).isEqualTo("192.0.2.20");
    }

    @Test
    void usesForwardedAddressOnlyWhenDirectPeerIsConfiguredAsTrustedProxy() {
        ClientIpResolver resolver = new ClientIpResolver("127.0.0.1");
        MockHttpServletRequest request = request("127.0.0.1");
        request.addHeader("X-Forwarded-For", "198.51.100.10");

        assertThat(resolver.resolve(request)).isEqualTo("198.51.100.10");
    }

    @Test
    void ignoresMalformedForwardedAddressEvenFromTrustedPeer() {
        ClientIpResolver resolver = new ClientIpResolver("127.0.0.1");
        MockHttpServletRequest request = request("127.0.0.1");
        request.addHeader("X-Forwarded-For", "attacker.example");

        assertThat(resolver.resolve(request)).isEqualTo("127.0.0.1");
    }

    private MockHttpServletRequest request(String remoteAddress) {
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.setRemoteAddr(remoteAddress);
        return request;
    }
}
