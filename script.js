

const firebaseConfig = {
    apiKey: "AIzaSyCSP25FVvHmpIjixM7Pg5KP9EhIcHE8Sf0",
    authDomain: "upx4-acessibilidade.firebaseapp.com",
    projectId: "upx4-acessibilidade",
    storageBucket: "upx4-acessibilidade.firebasestorage.app",
    messagingSenderId: "76453184065",
    appId: "1:76453184065:web:eee03e4ce2ae606104fcc0",
    measurementId: "G-78GSHNTCF4"
};

// Inicializa o Firebase (Verifica se já não foi iniciado)
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// Conecta ao banco de dados
const db = firebase.firestore();
const colecaoDeMarcadores = db.collection('marcadores');


// =================================================================
// PARTE 2: CONFIGURAÇÃO DO MAPA (LEAFLET)
// =================================================================

const latInicial = -19.90666;
const lonInicial = -43.96160;

const map = L.map('map').setView([latInicial, lonInicial], 17);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

// Ícones
const iconBlue = new L.Icon({
    iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const iconRed = new L.Icon({
    iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

const iconYellow = new L.Icon({
    iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41]
});

let marcadoresNaTela = [];


// =================================================================
// PARTE 3: LER DADOS EM TEMPO REAL (LIGADO!)
// =================================================================

colecaoDeMarcadores.onSnapshot(snapshot => {
    // Limpa marcadores antigos
    marcadoresNaTela.forEach(marker => marker.remove());
    marcadoresNaTela = []; 

    snapshot.docs.forEach(doc => {
        const dados = doc.data(); 
        const id = doc.id;       
        
        // Escolhe a cor do ícone
        let iconeSelecionado;
        if (dados.risco === 'alto') iconeSelecionado = iconRed;
        else if (dados.risco === 'medio') iconeSelecionado = iconYellow;
        else iconeSelecionado = iconBlue;

        // Cria o marcador no mapa
        const marcador = L.marker([dados.lat, dados.lon], { icon: iconeSelecionado })
            .addTo(map)
            .bindPopup(`
                <strong>Risco:</strong> ${dados.risco}
                <br>
                <strong>Problema:</strong> ${dados.descricao}
                <br><br>
                <button onclick="removerMarcador('${id}')">Remover</button>
            `);
        
        marcadoresNaTela.push(marcador);
    });
});


// =================================================================
// PARTE 4: SALVAR NO BANCO DE DADOS (LIGADO!)
// =================================================================

function aoClicarNoMapa(e) {
    const descricao = prompt("Qual o problema de acessibilidade neste local?");
    if (!descricao) return;
    
    let risco = prompt("Qual o nível de risco? (digite: baixo, medio, alto)");
    if (!risco) return;

    risco = risco.toLowerCase().trim();

    if (risco !== 'baixo' && risco !== 'medio' && risco !== 'alto') {
        alert("Risco inválido. Digite: baixo, medio ou alto.");
        return;
    }

    // Cria o objeto para salvar
    const novoPonto = {
        lat: e.latlng.lat,
        lon: e.latlng.lng,
        descricao: descricao,
        risco: risco
    };

    // Envia para o Firebase
    colecaoDeMarcadores.add(novoPonto)
        .then(() => console.log("Ponto salvo na nuvem!"))
        .catch(error => console.error("Erro ao salvar: ", error));
}

map.on('click', aoClicarNoMapa);


// =================================================================
// PARTE 5: REMOVER DO BANCO DE DADOS (LIGADO!)
// =================================================================

function removerMarcador(id) {
    if (confirm("Tem certeza que deseja remover este ponto permanentemente?")) {
        colecaoDeMarcadores.doc(id).delete()
            .then(() => {
                console.log("Ponto removido do banco de dados!");
                map.closePopup();
            })
            .catch(error => console.error("Erro ao remover: ", error));
    }
}


// =================================================================
// PARTE 6: EXTRAS (LEGENDA E GPS)
// =================================================================

// --- Legenda ---
const legenda = L.control({ position: 'bottomright' });

legenda.onAdd = function (map) {
    const div = L.DomUtil.create('div', 'info legend');
    const niveis = ['Alto', 'Medio', 'Baixo'];
    const classes = ['legend-icon-alto', 'legend-icon-medio', 'legend-icon-baixo'];

    div.innerHTML += '<strong>Nível de Risco</strong><br>';

    for (let i = 0; i < niveis.length; i++) {
        div.innerHTML +=
            '<i class="' + classes[i] + '"></i> ' + niveis[i] + '<br>';
    }
    return div;
};
legenda.addTo(map);

// --- Botão GPS ---
const gpsControl = L.control({ position: 'topleft' });

gpsControl.onAdd = function(map) {
    const btn = L.DomUtil.create('button', 'leaflet-control-gps');
    btn.innerHTML = '📍'; 
    btn.title = "Onde estou?";
    btn.onclick = function() {
        map.locate({setView: true, maxZoom: 16});
    };
    return btn;
};
gpsControl.addTo(map);

function aoEncontrarLocalizacao(e) {
    L.popup().setLatLng(e.latlng).setContent("Você está aqui!").openOn(map);
}
function aoErroLocalizacao(e) {
    // GPS pode falhar se não usar HTTPS ou se o usuário negar
    console.warn("Erro ao obter localização."); 
}

map.on('locationfound', aoEncontrarLocalizacao);
map.on('locationerror', aoErroLocalizacao);