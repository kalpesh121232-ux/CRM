package com.sargsoftech.sargcrm.service;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.net.InetAddress;
import java.net.UnknownHostException;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Component
public class ClientIpResolver {

    private final Set<String> trustedProxies;

    public ClientIpResolver(@Value("${app.auth.trusted-proxies:}") String trustedProxyAddresses) {
        this.trustedProxies = Arrays.stream(trustedProxyAddresses.split(","))
                .map(String::trim)
                .filter(address -> !address.isEmpty())
                .map(ClientIpResolver::normalizeIp)
                .filter(address -> address != null)
                .collect(Collectors.toUnmodifiableSet());
    }

    public String resolve(HttpServletRequest request) {
        String remoteAddress = normalizeIp(request.getRemoteAddr());
        if (remoteAddress == null) {
            return "unknown";
        }
        if (!trustedProxies.contains(remoteAddress)) {
            return remoteAddress;
        }

        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor == null || forwardedFor.isBlank()) {
            return remoteAddress;
        }
        List<String> forwardedAddresses = Arrays.stream(forwardedFor.split(","))
                .map(String::trim)
                .map(ClientIpResolver::normalizeIp)
                .toList();
        if (forwardedAddresses.stream().anyMatch(address -> address == null)) {
            return remoteAddress;
        }

        String clientAddress = remoteAddress;
        for (int index = forwardedAddresses.size() - 1;
             index >= 0 && trustedProxies.contains(clientAddress);
             index--) {
            clientAddress = forwardedAddresses.get(index);
        }
        return clientAddress;
    }

    private static String normalizeIp(String address) {
        if (address == null || address.isBlank()) {
            return null;
        }
        String value = address.trim();
        boolean ipv4 = value.matches("(?:[0-9]{1,3}\\.){3}[0-9]{1,3}");
        boolean ipv6 = value.indexOf(':') >= 0 && value.matches("[0-9a-fA-F:.]+");
        if (!ipv4 && !ipv6) {
            return null;
        }
        try {
            return InetAddress.getByName(value).getHostAddress();
        } catch (UnknownHostException exception) {
            return null;
        }
    }
}
