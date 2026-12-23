package com.example.server.notification;

/** 결재 알림. recipientId의 화면에 보낸다 */
public record ApprovalNotice(Long recipientId, String type, String approvalId, String number, String title) {
}
