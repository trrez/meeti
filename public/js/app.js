import "./asistencia.js";
import "./eliminarComentario.js";
(function () {
  // Valores iniciales con fallback
  // Obtener valores de la base de datos
  const lat = parseFloat(document.querySelector("#lat").value) || -33.4374527;
  const lng = parseFloat(document.querySelector("#lng").value) || -70.6520388;

  // Elementos del DOM
  const map = L.map("mapa").setView([lat, lng], 15);
  const direccion = document.querySelector("#direccion");
  const ciudad = document.querySelector("#ciudad");
  const estado = document.querySelector("#estado");
  const pais = document.querySelector("#pais");
  const latInput = document.querySelector("#lat");
  const lngInput = document.querySelector("#lng");
  const buscador = document.querySelector("#formbuscador");

  // Servicio de geocodificación
  const geocodeService = L.esri.Geocoding.geocodeService();

  // Capa base
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(map);

  // Variable global del marcador
  let marker;

  if (lat && lng) {
    // Agregar el pin
    marker = new L.marker([lat, lng], {
      draggable: true,
      autoPan: true,
    })
      .addTo(map)
      .bindPopup(direccion.value)
      .openPopup();

    marker.on("moveend", actualizarCamposDesdePin);
  }

  // Función para crear y configurar el marcador
  function crearMarker(latlng, popupText = "Seleccionar Direccion") {
    if (marker) {
      marker.remove(); // Elimina el marcador anterior
    }

    marker = new L.marker(latlng, {
      draggable: true,
      autoPan: true,
    })
      .addTo(map)
      .bindPopup(popupText)
      .openPopup();

    // Evento al mover el pin
    marker.on("moveend", actualizarCamposDesdePin);
  }

  // Función para actualizar campos al mover el pin
  function actualizarCamposDesdePin(e) {
    const posicion = e.target.getLatLng();
    map.panTo(posicion);

    geocodeService
      .reverse()
      .latlng(posicion, 15)
      .run(function (error, resultado) {
        if (error) return;

        marker.bindPopup(resultado.address.Address);
        direccion.value = resultado?.address?.Address ?? "";
        ciudad.value = resultado?.address?.City ?? "";
        estado.value = resultado?.address?.Region ?? "";
        pais.value = resultado?.address?.CountryCode ?? "";
        latInput.value = resultado?.latlng?.lat ?? "";
        lngInput.value = resultado?.latlng?.lng ?? "";
      });
  }

  // Función para buscar dirección desde el input
  function buscarDireccion(e) {
    const texto = e.target.value;
    if (texto.length > 8) {
      geocodeService
        .geocode()
        .text(texto)
        .run(function (error, resultado) {
          if (error || !resultado?.results?.[0]) {
            console.error("Error en geocodificación:", error);
            return;
          }

          const datos = resultado.results[0];
          const latlng = datos.latlng;

          direccion.value = datos?.properties?.ShortLabel ?? "";
          ciudad.value = datos?.properties?.City ?? "";
          estado.value = datos?.properties?.MetroArea ?? "";
          pais.value = datos?.properties?.CntryName ?? "";
          latInput.value = latlng.lat;
          lngInput.value = latlng.lng;

          map.setView(latlng, 15);
          crearMarker(latlng, datos.text);
        });
    }
  }

  // Inicializar marcador con valores actuales
  crearMarker([lat, lng]);

  // Escuchar cambios en el buscador
  buscador.addEventListener("input", buscarDireccion);
})();
