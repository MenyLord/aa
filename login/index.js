// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/11.3.1/firebase-analytics.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs
} from "https://www.gstatic.com/firebasejs/11.3.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyABPtL7mA_Jwmw2sLoDef2GtsdDDv-obhg",
  authDomain: "mapon2020-158a5.firebaseapp.com",
  projectId: "mapon2020-158a5",
  storageBucket: "mapon2020-158a5.firebasestorage.app",
  messagingSenderId: "1003726385126",
  appId: "1:1003726385126:web:851b644ed253b3476a7027",
  measurementId: "G-Y4HRSLV0LF"
};

// Initialize Firebase

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);



let map;
const { AdvancedMarkerElement } = google.maps.importLibrary("marker");
const dialog = document.querySelector(".popup");

const lat = document.getElementById("latitude");
const lng = document.getElementById("longitude");
const zoomInput = document.getElementById("zoomInput");
const buttonSet = document.getElementById("buttonSet");
const locationSelect = document.getElementById("locationSelect");
const placeInfo = document.getElementById("placeInfo");
const distanceInput = document.getElementById("distanceInput");
const popupLatitude = document.querySelector("#inpLatitude");
const popupLongitude = document.querySelector("#inpLongitude");
const pupopButton = document.querySelector("#pupopButton");
const inplace = document.querySelector("#placeName");
const smallWarning = document.querySelector("#smallWarning");



const icons = {
  defaultMarker: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
  blueMarker: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
  greenMarker: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
  yellowMarker: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
  purpleMarker: "https://maps.google.com/mapfiles/ms/icons/purple-dot.png",
  orangeMarker: "https://maps.google.com/mapfiles/ms/icons/orange-dot.png",
};

const wondersOfTheWorld = [
  { place: "Gran Muralla China", lat: 40.4319, lng: 116.5704, placeId: "ChIJKyDTPA9fHzYReJcO5Xt0AZk" },
  { place: "Petra", lat: 30.3285, lng: 35.4444, placeId: "ChIJdVJLVhAaZg0RrkR1X4uH7Tg" },
  { place: "Cristo Redentor", lat: -22.9519, lng: -43.2105, placeId: "ChIJFzM6nTUEj5QRNxsD5d8XkEw" },
  { place: "Machu Picchu", lat: -13.1631, lng: -72.5450, placeId: "ChIJr8Rz5Cfa2TMRRm2HTVhGHNw" },
  { place: "Chichén Itzá", lat: 20.6829, lng: -88.5687, placeId: "ChIJ06YHPA5M1jIRR43Gv5jjOH4" },
  { place: "Roman Colosseum", lat: 41.8902, lng: 12.4922, placeId: "ChIJ7bO3TqWcZ0gRHYyCgKC8z6g" },
  { place: "Taj Mahal", lat: 27.1751, lng: 78.0421, placeId: "ChIJPc7w2vGFYz4Ra7O7jBXHG5A" },
];

const wondersSelect = document.getElementById("wondersSelect");

wondersOfTheWorld.forEach((wonder, i) => {
  let opt = document.createElement("option");
  opt.value = i;
  opt.innerHTML = wonder.place;
  wondersSelect.appendChild(opt);
});

wondersSelect.addEventListener("change", function () {
  const selectedWonderIndex = wondersSelect.value;
  const selectedWonder = wondersOfTheWorld[selectedWonderIndex];
  
  const newCenter = { lat: selectedWonder.lat, lng: selectedWonder.lng };
  map.setCenter(newCenter);
  map.setZoom(16); 

  const service = new google.maps.places.PlacesService(map);
  getPlaceDetails(selectedWonder.placeId, service);
});

const iconSelect = document.getElementById("iconSelect");
const iconImage = document.getElementById("iconImage");

iconSelect.addEventListener("change", function () {
  const selectedIcon = iconSelect.value;
  const iconUrl = icons[selectedIcon];

  if (iconUrl) {
    iconImage.src = iconUrl;
    iconImage.alt = selectedIcon;
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const defaultIcon = "defaultMarker";
  iconSelect.value = defaultIcon;
  iconImage.src = icons[defaultIcon];
  iconImage.alt = defaultIcon;
});

const locations = [
];

locations.forEach((loc, i) => {
  let opt = document.createElement("option");
  opt.value = i;
  opt.innerHTML = loc.place;
  locationSelect.appendChild(opt);
});

const markers = [];function getPlaceDetails(placeId, placesService) {
  placesService.getDetails({ placeId }, (place, status) => {
    console.log(status); 
    if (status === google.maps.places.PlacesServiceStatus.OK) {
      console.log(place); 
      placeInfo.innerHTML = `
        <strong>Nombre:</strong> ${place.name} <br>
        <strong>Dirección:</strong> ${place.formatted_address} <br>
        <strong>Teléfono:</strong> ${place.formatted_phone_number || "No disponible"} <br>
        <strong>Rating:</strong> ${place.rating || "No disponible"} ⭐
      `;
    } else {
      placeInfo.innerHTML = `<strong>No se pudo obtener información del lugar.</strong>`;
    }
  });
}


function setlocations() {
  let selectedIndex = locationSelect.value;
  lat.value = locations[selectedIndex].lat;
  lng.value = locations[selectedIndex].lng;

  const newCenter = { lat: parseFloat(lat.value), lng: parseFloat(lng.value) };
  map.setCenter(newCenter);

  const service = new google.maps.places.PlacesService(map);
  const placeId = locations[selectedIndex].placeId;

  if (placeId) {
    getPlaceDetails(placeId, service);
  } else {
    placeInfo.innerHTML = "No se pudo obtener la información del lugar.";
  }
}

function calculateDistance() {
  if (markers.length < 2) {
    distanceInput.value = "";
    return;
  }

  const pos1 = markers[0].getPosition();
  const pos2 = markers[1].getPosition();
  const distance = google.maps.geometry.spherical.computeDistanceBetween(pos1, pos2) / 1000;

  distanceInput.value = `${distance.toFixed(2)} km`;
}
function addInfo(location) {
  lat.value = location.lat();
  lng.value = location.lng();
}


function addMarker(location) {
  const selectedIcon = iconSelect.value ? icons[iconSelect.value] : icons.defaultMarker;

  const marker = new google.maps.Marker({

    position: location,
    map,
    icon: { url: selectedIcon, scaledSize: new google.maps.Size(50, 30) },
  });

  marker.addListener("click", () => {
    marker.setMap(null);
    const index = markers.indexOf(marker);
    if (index > -1) markers.splice(index, 1);
    calculateDistance();
    
  });

  markers.push(marker);
  if (markers.length > 2) {
    markers[0].setMap(null);
    markers.shift();
  }
  calculateDistance();

  lat.value = location.lat;
  lng.value = location.lng;

}

function setCoordinates() {
  const newCenter = { lat: parseFloat(lat.value), lng: parseFloat(lng.value) };

  
  let zoom = parseInt(zoomInput.value);

 
  if (isNaN(zoom) || zoom < 1 || zoom > 20) {
    zoom = 16; 
  }

  map.setCenter(newCenter);
  map.setZoom(zoom);
}

async function initMap() {
  const { Map } = await google.maps.importLibrary("maps");
  const { Geometry } = await google.maps.importLibrary("geometry");
  const { PlacesService } = await google.maps.importLibrary("places");

  map = new Map(document.getElementById("map"), {
    center: { lat: 25.501584265759714, lng: -103.551286103138 },
    zoom: 16,
  });

  const placesService = new PlacesService(map);

  map.addListener("click", function (e) {
    const clickedLocation = { lat: e.latLng.lat(), lng: e.latLng.lng() };
    obtenerClimaPorUbicacion(e.latLng.lat(), e.latLng.lng());
  
    
    popupLatitude.value = clickedLocation.lat;
    popupLongitude.value = clickedLocation.lng;
    dialog.showModal();
  
    
    addMarker(e.latLng);
    addInfo(e.latLng);
    console.log(clickedLocation);
  
    
    const request = {
      location: new google.maps.LatLng(clickedLocation.lat, clickedLocation.lng),
      radius: 500,
      type: ["point_of_interest"],
    };
  
    placesService.nearbySearch(request, (results, status) => {
      if (status === google.maps.places.PlacesServiceStatus.OK && results.length > 0) {
        const place = results[0]; 
        getPlaceDetails(place.place_id, placesService);
      } else {
        placeInfo.innerHTML = `<strong>No se encontró información del lugar.</strong>`;
        getPlaceDetails(place.place_id, placesService);
      }
    });
  
    function showPopup(location) {
      popupLatitude.value = location.lat();
      popupLongitude.value = location.lng();
      dialog.showModal();
    }
    
  });
  
}
function addDB(location) {
  const coords = {
    lat: location.lat,
    lng: location.lng,
    placename: location.placename,
    
  };
  saveMarkerToFirebase(coords.lat, coords.lng, "defaultMarker");
}
async function saveMarkerToFirebase(lat, lng, icon) {
  try {
    await addDoc(collection(db, "markers"), {
      latitude: Number(lat),   // 🔥 Convertir a número
      longitude: Number(lng),  // 🔥 Convertir a número
      icon: icon,
      timestamp: new Date()
    });
    console.log("Marcador guardado en Firebase");
  } catch (error) {
    console.error("Error al guardar el marcador: ", error);
  }
}
buttonSet.addEventListener("click", setCoordinates);
locationSelect.addEventListener("change", setlocations);
pupopButton.addEventListener("click", (e) => {
  e.preventDefault();
  if (inplace.value.length == 0) { 
    smallWarning.textContent = "empty data";
  } else {
    let data = {
      lat: Number(popupLatitude.value),  // ✅ Convertir a número
      lng: Number(popupLongitude.value), // ✅ Convertir a número
      placename: inplace.value,
    };
    saveMarkerToFirebase(data.lat, data.lng, "defaultMarker");
    addDB(data);
    dialog.close();
    smallWarning.textContent = null;
  }
});
async function loadMarkersFromFirestore() {
  try {
    const querySnapshot = await getDocs(collection(db, "locations"));

    querySnapshot.forEach((doc) => {
      const data = doc.data();
      const position = { lat: data.lat, lng: data.lng };

      new google.maps.Marker({
        position,
        map,
      });
    });
    console.log("Markers loaded from Firestore");
  } catch (error) {
    console.error("Error loading markers from Firestore: ", error);
  }
}
async function obtenerClimaPorUbicacion(lat, lng) {
  const apiKey = "43352897d9df4b448a0193402251803";  // Usa una API Key válida
  const url = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${lat},${lng}&lang=es`;

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) throw new Error("Ubicación no encontrada");

    const datos = await respuesta.json();
    const { temp_c, condition } = datos.current;
    document.getElementById("resultado").innerHTML = `
        <p>Temperatura: ${temp_c}°C</p>
        <p>Condición: ${condition.text}</p>
        <img src="${condition.icon}" alt="Icono del clima">
    `;
  } catch (error) {
    document.getElementById("resultado").innerHTML = `<p>Error: ${error.message}</p>`;
  }
}

initMap().then(loadMarkersFromFirestore);
