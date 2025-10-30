// --- PARTE 1: CONFIGURAÇÃO DO FIREBASE (DESLIGADO) ---
// !! DEIXAM POR ENQUANTO PARA O MAPA FUNCIONAR !!

// const firebaseConfig = {
//     apiKey: "SEU_API_KEY",
//     authDomain: "SEU_AUTH_DOMAIN",
//     projectId: "SEU_PROJECT_ID",
//     storageBucket: "SEU_STORAGE_BUCKET",
//     messagingSenderId: "SEU_MESSAGING_SENDER_ID",
//     appId: "SEU_APP_ID"
// };

// // Inicializa o Firebase
// firebase.initializeApp(firebaseConfig);

// // Pega a referência do banco de dados Firestore
// const db = firebase.firestore();
// const colecaoDeMarcadores = db.collection('marcadores');


// --- PARTE 2: CONFIGURAÇÃO DO MAPA (LEAFLET) ---
const latInicial = -19.90666;
const lonInicial = -43.96160;

// Inicializa o mapa
const map = L.map('map').setView([latInicial, lonInicial], 17);

// Adiciona o "mapa base"
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

// --- Definição dos Ícones Coloridos ---
const iconBlue = new L.Icon({
    iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconRed = new L.Icon({
    iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const iconYellow = new L.Icon({
    iconUrl: 'https://cdn.rawgit.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-yellow.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Array para guardar os marcadores que estão na tela
let marcadoresNaTela = [];

// --- PARTE 3: LER DADOS (PRONTO PARA REATIVAR) ---
// 
// colecaoDeMarcadores.onSnapshot(snapshot => {
//     marcadoresNaTela.forEach(marker => marker.remove());
//     marcadoresNaTela = []; 

//     snapshot.docs.forEach(doc => {
//         const dados = doc.data(); 
//         const id = doc.id;       
        
//         let iconeSelecionado;
//         if (dados.risco === 'alto') {
//             iconeSelecionado = iconRed;
//         } else if (dados.risco === 'medio') {
//             iconeSelecionado = iconYellow;
//         } else {
//             iconeSelecionado = iconBlue;
//         }
 
//         const marcador = L.marker([dados.lat, dados.lon], { icon: iconeSelecionado })
//             .addTo(map)
//             .bindPopup(`
//                 <strong>Risco:</strong> ${dados.risco}
//                 <br>
//                 <strong>Problema:</strong> ${dados.descricao}
//                 <br><br>
//                 <button onclick="removerMarcador('${id}')">Remover</button>
//             `);
        
//         marcadoresNaTela.push(marcador);
//     });
// });


// --- PARTE 4: ADICIONAR MARCADOR AO CLICAR ---
function aoClicarNoMapa(e) {
    const descricao = prompt("Qual o problema de acessibilidade neste local?");
    if (!descricao) return; // Cancela se o usuário clicar em "cancelar"
    
    let risco = prompt("Qual o nível de risco? (digite: baixo, medio, alto)");
    if (!risco) return; // Cancela se o usuário clicar em "cancelar"

    risco = risco.toLowerCase().trim();

    // Validação da entrada do usuário
    if (risco !== 'baixo' && risco !== 'medio' && risco !== 'alto') {
        alert("Risco inválido. Por favor, digite 'baixo', 'medio' ou 'alto'.");
        return;
    }

    // --- Modo de teste (temporário, para ver funcionando) ---
    let iconTeste;
    if (risco === 'alto') iconTeste = iconRed;
    else if (risco === 'medio') iconTeste = iconYellow;
    else iconTeste = iconBlue;

    L.marker(e.latlng, { icon: iconTeste }).addTo(map)
       .bindPopup(`
            <strong>Risco:</strong> ${risco}
            <br>
            <strong>Problema:</strong> ${descricao}
            <br><br>
            <button onclick="removerMarcador(null)">Remover</button>
        `);
    
    console.log(`Ponto de teste [${risco}] adicionado.`);

    // --- O código para salvar no Firebase (pronto para reativar) ---
    // const novoPonto = {
    //     lat: e.latlng.lat,
    //     lon: e.latlng.lng,
    //     descricao: descricao,
    //     risco: risco
    // };

    // colecaoDeMarcadores.add(novoPonto)
    //     .then(() => console.log("Ponto salvo com sucesso!"))
    //     .catch(error => console.error("Erro ao salvar ponto: ", error));
}

// "Escuta" por cliques no mapa
map.on('click', aoClicarNoMapa);


// --- PARTE 5: REMOVER MARCADOR ---
function removerMarcador(id) {
    // !! AVISO TEMPORÁRIO !!
     alert("Função de remover desabilitada (Firebase desligado).");

    // --- O código real (pronto para reativar) ---
    // if (id === null) {
    //     alert("Este ponto de teste não pode ser removido (não está salvo).");
    //     return;
    // }

    // if (confirm("Tem certeza que deseja remover este ponto?")) {
    //     colecaoDeMarcadores.doc(id).delete()
    //         .then(() => {
    //             console.log("Ponto removido com sucesso!");
    //             map.closePopup();
    //         })
    //         .catch(error => console.error("Erro ao remover ponto: ", error));
    // }
}