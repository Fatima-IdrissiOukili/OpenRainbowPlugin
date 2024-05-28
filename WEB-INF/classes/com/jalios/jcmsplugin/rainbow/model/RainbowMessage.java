package com.jalios.jcmsplugin.rainbow.model;

import java.util.Date;
import java.util.List;

public class RainbowMessage {
    private String id;
    private String type;
    private String data;
    private Date date;
    private String senderId;
    private boolean isForwarded;
    private int receiptStatus;
    private String status;
    private String urgency;
    private Object shortFileDescriptor;
    private String fileId;
    private List<String> messageHistory;
    private String side;
    private Object additionalContent;
    private String answeredMsgId;

    // Getters and Setters
    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getData() {
        return data;
    }

    public void setData(String data) {
        this.data = data;
    }

    public Date getDate() {
        return date;
    }

    public void setDate(Date date) {
        this.date = date;
    }

    public String getSenderId() {
        return senderId;
    }

    public void setSenderId(String senderId) {
        this.senderId = senderId;
    }

    public boolean isForwarded() {
        return isForwarded;
    }

    public void setForwarded(boolean forwarded) {
        isForwarded = forwarded;
    }

    public int getReceiptStatus() {
        return receiptStatus;
    }

    public void setReceiptStatus(int receiptStatus) {
        this.receiptStatus = receiptStatus;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getUrgency() {
        return urgency;
    }

    public void setUrgency(String urgency) {
        this.urgency = urgency;
    }

    public Object getShortFileDescriptor() {
        return shortFileDescriptor;
    }

    public void setShortFileDescriptor(Object shortFileDescriptor) {
        this.shortFileDescriptor = shortFileDescriptor;
    }

    public String getFileId() {
        return fileId;
    }

    public void setFileId(String fileId) {
        this.fileId = fileId;
    }

    public List<String> getMessageHistory() {
        return messageHistory;
    }

    public void setMessageHistory(List<String> messageHistory) {
        this.messageHistory = messageHistory;
    }

    public String getSide() {
        return side;
    }

    public void setSide(String side) {
        this.side = side;
    }

    public Object getAdditionalContent() {
        return additionalContent;
    }

    public void setAdditionalContent(Object additionalContent) {
        this.additionalContent = additionalContent;
    }

    public String getAnsweredMsgId() {
        return answeredMsgId;
    }

    public void setAnsweredMsgId(String answeredMsgId) {
        this.answeredMsgId = answeredMsgId;
    }
}

