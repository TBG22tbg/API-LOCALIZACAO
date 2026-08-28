// Configuração inicial do mapa
//Definimos aqui um ligar para a posição inicial do mapa (neste caso, no Brasil)
const mapa = L.map('mapa').setView([-14.235, -51.9253], 4);
 
//Responsavel por adicionar as imagens do mapa utilizando OpenStreetMap
//{s} é de servidor, {z} é o zoom, {x} é horizontal, {y} é vertical
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(mapa);
 
// Esta será nossa marcador atual, ele quem vai permitir que a gente remova o marcador antigo
let marcador;
 
const inputCep = document.getElementById('cep');
const btnBuscarBuscar = document.getElementById('btnBuscar');
const btnLocalizacao = document.getElementById('btnLocalizacao');
const mensagem = document.getElementById('mensagem');
//Evento que será disparado ao clicar no botão "Buscar"
//Iremos disparar uma função assincrona onde o valor do imput será trazido
//para dentro da função sem os espaços vazios.
btnBuscarBuscar.addEventListener('click', async () => {
    const cep = inputCep.value.trim();
    mensagem.textContent = '';
    //Se não houver um cep digitado no input
    if (!cep) {
        mensagem.textContent = 'Informe um CEP';
        return;
    }
    try {
        // O nosso frontend não consulta diretamente a ViaCep, ela consulta a nossa API
        const resposta = await fetch(`http://localhost:3000/localizacao/cep/${cep}/coordenadas`);
 
        // Convertemos a resposta para JSON
        const dados = await resposta.json();
 
        if (!resposta.ok){
            throw new Error(dados.message || 'Não foi possível realizar a consulta')
        }
 
        preencherInformacoes(dados);
 
        atualizarMapa(
            dados.latitude,
            dados.longitude,
            `${dados.logradouro} - ${dados.cidade}`
        );
       
    } catch  (erro) {
        mensagem.textContent = erro.message;
    }
});
//Função responsável por preencher as informações sobre o cep, na tela do usuario
function preencherInformacoes(dados){
    document.getElementById('resultadoCep').textContent = dados.cep || '-';
    document.getElementById('logradouro').textContent = dados.logradouro || '-';
    document.getElementById('bairro').textContent = dados.bairro || '-';
    document.getElementById('cidade').textContent = dados.cidade || '-';
    document.getElementById('estado').textContent = dados.estado || '-';
    document.getElementById('latitude').textContent = dados.latitude;
    document.getElementById('longitude').textContent = dados.longitude;
}
//Função responsavél por atualizar nosso mapa com as novas coordenadas
function atualizarMapa(latitude, longitude, textoMarcador) {
    //Centraliza o mapa na localização informada
    mapa.setView([latitude, longitude], 15);
    // Se já existir um marcador, removemos antes de criar um novo
    if(marcador) {
        mapa.removeLayer(marcador);
    }
    //Cria o novo marcador (vermelho, no mapa)
    marcador = L.marker([latitude, longitude])
    .addTo(mapa)
    .bindPopup(textoMarcador)
    .openPopup();
 
}
// Localização atual
btnLocalizacao.addEventListener('click', () => {
    mensagem.textContent = '';
    // Verificamos se o navegador possui suporte à geolocalização
    if (!navigator.geolocation) {
        mensagem.textContent = 'Seu navegador não possui suporte de geolocalização'
        return;
    }

    // Caso tenha suporte, podemos prosseguir solicitando a localização atual
    navigator.geolocation.getCurrentPosition((posicao) => {
        // Pegamos as informações através do navegador
        const latitude = posicao.coords.latitude;
        const longitude = posicao.coords.longitude;
        // Mostramos as coordenadas na tela
        document.getElementById('latitude').textContent = latitude;
        document.getElementById('longitude').textContent = longitude;
        // A partir daqui, como não precisamos do CEP, limpamos os campos do endereço
        document.getElementById('resultadoCep').textContent = '-';
        document.getElementById('logradouro').textContent = '-';
        document.getElementById('bairro').textContent = '-';
        document.getElementById('cidade').textContent = '-';
        document.getElementById('estado').textContent = '-';
             //Atualizamos o mapa
        atualizarMapa(latitude, longitude, 'Minha localização');
    },
    //Caso haja algum erro
    (erro) => {
        if (erro.code === 1){
            mensagem.textContent = 'Permissão de localização negada'
        } else {
            mensagem.textContent = 'Não foi possivel obter sua localização'
        }
    })
})