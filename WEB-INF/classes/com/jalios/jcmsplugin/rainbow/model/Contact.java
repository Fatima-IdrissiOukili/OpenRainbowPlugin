package com.jalios.jcmsplugin.rainbow.model;

import com.jalios.jcms.Data;
import com.jalios.jcms.Publication;

public class Contact extends Publication {
  private String email;
  private String phone;
  private String imageUrl; // Nouveau champ pour l'URL de l'image

  // Constructeur par défaut requis par certaines bibliothèques
  public Contact() {
  }

  // Constructeur avec paramètres
  public Contact(String title, String email, String phone, String imageUrl) {
    setTitle(title); // Méthode héritée de Publication
    this.email = email;
    this.phone = phone;
    this.imageUrl = imageUrl;
  }

  // Getters et setters pour les champs email, phone et imageUrl
  public String getEmail() {
    return email;
  }

  public void setEmail(String email) {
    this.email = email;
  }

  public String getPhone() {
    return phone;
  }

  public void setPhone(String phone) {
    this.phone = phone;
  }

  public String getImageUrl() {
    return imageUrl;
  }

  public void setImageUrl(String imageUrl) {
    this.imageUrl = imageUrl;
  }

  // Méthode héritée de Data/Publication pour le contenu HTML
  
  public String getContent() {
    return "<h1>" + getTitle() + "</h1><img src='" + imageUrl + "' alt='" + getTitle() + "' /><p>Email: " + email + "</p><p>Phone: " + phone + "</p>";
  }

  // Méthode toString pour un affichage convivial des objets Contact
  @Override
  public String toString() {
    return "Contact{" +
            "title='" + getTitle() + '\'' +
            ", email='" + email + '\'' +
            ", phone='" + phone + '\'' +
            ", imageUrl='" + imageUrl + '\'' +
            '}';
  }
}
