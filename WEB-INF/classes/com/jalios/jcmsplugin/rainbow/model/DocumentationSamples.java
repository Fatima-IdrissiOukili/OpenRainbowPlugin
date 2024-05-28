package com.jalios.jcmsplugin.rainbow.model;

import java.util.ArrayList;
import java.util.List;

public class DocumentationSamples {
  public static List<Contact> getSampleContacts() {
    List<Contact> contacts = new ArrayList<>();
    contacts.add(new Contact("fatima idrissi oukili", "john.doe@example.com", "123-456-7890", "plugins/RainbowPlugin/images/titi.jpg"));
    contacts.add(new Contact("Jane Smith", "jane.smith@example.com", "234-567-8901", "plugins/RainbowPlugin/images/normal.jpg"));
    contacts.add(new Contact("Alice Johnson", "alice.johnson@example.com", "345-678-9012", "plugins/RainbowPlugin/images/normal.jpg"));
    return contacts;
  }
}
