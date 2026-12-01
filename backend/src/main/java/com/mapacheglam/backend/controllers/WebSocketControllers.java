package com.mapacheglam.backend.controllers;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;

@Controller
public class WebSocketControllers {
    @MessageMapping("/notificacion")
    @SendTo("/topic/citas")
    public String enviarNotificacion(String mensaje) {
        return mensaje;
    }
}
