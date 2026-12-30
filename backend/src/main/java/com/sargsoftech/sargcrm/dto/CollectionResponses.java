package com.sargsoftech.sargcrm.dto;

import java.time.Instant;

public final class CollectionResponses {

    private CollectionResponses() {
    }

    public record Link(
            String id, String title, String category, Instant expiresAt, Instant usedAt, Instant revokedAt,
            Instant createdAt, String submissionId
    ) {
    }

    public record CreatedLink(String id, String title, String category, String token, Instant expiresAt) {
    }

    public record PublicForm(String title, String category, Instant expiresAt) {
    }

    public record File(String id, String originalFilename, String contentType, long fileSize) {
    }

    public record Submission(
            String id, String linkId, String linkTitle, String category, String customerName,
            String email, String phone, String place, String company, String purpose, String budget,
            String timeline, String details, Instant submittedAt, File file
    ) {
    }

    public record FileDownload(byte[] content, String filename, String contentType) {
    }
}
