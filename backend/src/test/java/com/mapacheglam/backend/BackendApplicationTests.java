package com.mapacheglam.backend;

import com.mapacheglam.backend.models.Cabina;
import com.mapacheglam.backend.models.Cliente;
import com.mapacheglam.backend.models.Cosmetologo;
import com.mapacheglam.backend.models.Facial;
import com.mapacheglam.backend.repositories.CabinaRepository;
import com.mapacheglam.backend.repositories.CitaRepository;
import com.mapacheglam.backend.repositories.ClienteRepository;
import com.mapacheglam.backend.repositories.CosmetologoRepository;
import com.mapacheglam.backend.repositories.FacialRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import tools.jackson.databind.ObjectMapper;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
		"spring.datasource.url=jdbc:h2:mem:mapacheglam;MODE=MySQL;DB_CLOSE_DELAY=-1",
		"spring.datasource.driver-class-name=org.h2.Driver",
		"spring.datasource.username=sa",
		"spring.datasource.password=",
		"spring.jpa.hibernate.ddl-auto=create-drop"
})
@AutoConfigureMockMvc
class BackendApplicationTests {
	@Autowired
	private MockMvc mockMvc;
	@Autowired
	private ObjectMapper objectMapper;
	@Autowired
	private ClienteRepository clienteRepository;
	@Autowired
	private CabinaRepository cabinaRepository;
	@Autowired
	private CosmetologoRepository cosmetologoRepository;
	@Autowired
	private FacialRepository facialRepository;
	@Autowired
	private CitaRepository citaRepository;

	@Test
	void contextLoads() {
	}

	@Test
	void createsBookingWithSelectedStaffAndDatabaseServicePrice() throws Exception {
		citaRepository.deleteAll();
		cosmetologoRepository.deleteAll();
		cabinaRepository.deleteAll();
		clienteRepository.deleteAll();

		Cliente cliente = new Cliente();
		cliente.setNombre("Ana");
		cliente.setApellidos("Prueba");
		cliente.setTelefono("5512345678");
		cliente.setEmail("ana.prueba@example.com");
		cliente.setPassword("password123");
		cliente.setTipoPiel("Mixta");
		cliente = clienteRepository.save(cliente);

		Cabina cabina = new Cabina();
		cabina.setNombre("Cabina de prueba");
		cabina.setDireccion("Dirección de prueba");
		cabina = cabinaRepository.save(cabina);

		Cosmetologo cosmetologo = new Cosmetologo();
		cosmetologo.setNombre("Especialista elegida");
		cosmetologo.setEmail("especialista@example.com");
		cosmetologo.setPassword("password123");
		cosmetologo.setTipoUsuario("COSMETOLOGA");
		cosmetologo.setExperiencia(2);
		cosmetologo.setEspecialidadFacial("Limpieza facial");
		cosmetologo.setCabina(cabina);
		cosmetologo = cosmetologoRepository.save(cosmetologo);

		Facial servicio = facialRepository.findAll().get(0);
		String solicitud = objectMapper.writeValueAsString(Map.of(
				"nombre", "Ana Prueba",
				"telefono", cliente.getTelefono(),
				"correo", cliente.getEmail(),
				"fecha", LocalDate.now().plusDays(1).toString(),
				"hora", LocalTime.of(11, 0).toString(),
				"personalId", cosmetologo.getId(),
				"servicioIds", List.of(servicio.getId())));

		mockMvc.perform(post("/api/citas")
						.contentType(MediaType.APPLICATION_JSON)
						.content(solicitud))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.personal").value("Especialista elegida"))
				.andExpect(jsonPath("$.servicios[0]").value(servicio.getNombreFacial()))
				.andExpect(jsonPath("$.total").value(servicio.getPrecio().doubleValue()));
	}
}
