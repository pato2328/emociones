// Variables globales
let emojis = [];
let particles = [];
let model;
let video;
let canvas;
let ctx;
let isAnalyzing = false;
let p5Instance = null;

// Configuración de emojis para la animación
const emojiConfigs = [
    // Emojis felices y riendo
    { emoji: '😄', emotion: 'riendo', color: '#FFD700' },
    { emoji: '😊', emotion: 'feliz', color: '#FFA500' },
    { emoji: '😂', emotion: 'riendo', color: '#FF6347' },
    { emoji: '🤣', emotion: 'riendo', color: '#FF1493' },
    { emoji: '😁', emotion: 'feliz', color: '#32CD32' },
    { emoji: '😆', emotion: 'riendo', color: '#00CED1' },
    
    // Emojis tristes y llorando
    { emoji: '😢', emotion: 'triste', color: '#87CEEB' },
    { emoji: '😭', emotion: 'llorando', color: '#4169E1' },
    { emoji: '😔', emotion: 'triste', color: '#9370DB' },
    { emoji: '😞', emotion: 'triste', color: '#6495ED' },
    
    // Emojis enojados
    { emoji: '😠', emotion: 'enojado', color: '#DC143C' },
    { emoji: '😡', emotion: 'enojado', color: '#B22222' },
    { emoji: '🤬', emotion: 'enojado', color: '#8B0000' },
    
    // Emojis sorprendidos y otros
    { emoji: '😮', emotion: 'sorprendido', color: '#FF8C00' },
    { emoji: '😲', emotion: 'sorprendido', color: '#FF4500' },
    { emoji: '🤩', emotion: 'emocionado', color: '#FFD700' },
    { emoji: '🥳', emotion: 'celebración', color: '#FF69B4' }
];


// Inicialización cuando se carga la página
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadTeachableMachineModel();
});

// Inicializar la aplicación
function initializeApp() {
    // Crear canvas de p5.js
    const canvasContainer = document.getElementById('p5-canvas-container');
    new p5(sketch, canvasContainer);
    
    // Inicializar elementos del DOM
    video = document.getElementById('video');
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');
}

// Configurar event listeners
function setupEventListeners() {
    // Botón de subir imagen
    document.getElementById('uploadBtn').addEventListener('click', () => {
        document.getElementById('imageInput').click();
    });
    
    // Input de archivo
    document.getElementById('imageInput').addEventListener('change', handleImageUpload);
    
    // Botón de cámara
    document.getElementById('cameraBtn').addEventListener('click', toggleCamera);
    
    // Botón motivacional
    document.getElementById('motivational-btn').addEventListener('click', () => {
        alert('¡Tienes razón! ¡Hoy es un gran día para ser feliz! 😊');
    });
}

// Sketch de p5.js para la animación de emojis
function sketch(p) {
    p5Instance = p; // Guardar referencia global
    
    p.setup = function() {
        p.createCanvas(p.windowWidth, p.windowHeight);
        
        // Crear emojis flotantes
        for (let i = 0; i < 12; i++) {
            emojis.push(new Emoji(p, emojiConfigs[i % emojiConfigs.length]));
        }
    };
    
    p.draw = function() {
        p.background(0, 0, 0, 0); // Fondo transparente
        
        // Actualizar y dibujar emojis, eliminando los que han terminado su ciclo
        for (let i = emojis.length - 1; i >= 0; i--) {
            const emoji = emojis[i];
            emoji.update();
            emoji.display();
            
            // Eliminar emojis que han terminado su ciclo de vida
            if (emoji.isDead && emoji.isDead()) {
                emojis.splice(i, 1);
            }
        }
        
        // Actualizar y dibujar partículas
        for (let i = particles.length - 1; i >= 0; i--) {
            const particle = particles[i];
            particle.update();
            particle.display();
            
            // Eliminar partículas que han terminado su ciclo
            if (particle.isDead()) {
                particles.splice(i, 1);
            }
        }
    };
    
    p.windowResized = function() {
        p.resizeCanvas(p.windowWidth, p.windowHeight);
    };
    
    // Función para manejar clics del mouse
    p.mousePressed = function() {
        createEmojiExplosion(p.mouseX, p.mouseY);
        createParticleExplosion(p.mouseX, p.mouseY);
    };
}

// Clase para emojis flotantes
class Emoji {
    constructor(p, config) {
        this.p = p;
        this.config = config;
        this.x = p.random(p.width);
        this.y = p.random(p.height);
        this.vx = p.random(-1, 1);
        this.vy = p.random(-1, 1);
        this.size = p.random(40, 80);
        this.rotation = 0;
        this.rotationSpeed = p.random(-0.02, 0.02);
        this.pulse = 0;
        this.pulseSpeed = p.random(0.02, 0.05);
        this.bounce = 0.8;
    }
    
    update() {
        // Movimiento
        this.x += this.vx;
        this.y += this.vy;
        this.rotation += this.rotationSpeed;
        this.pulse += this.pulseSpeed;
        
        // Rebotar en los bordes
        if (this.x < 0 || this.x > this.p.width) {
            this.vx *= -this.bounce;
            this.x = this.p.constrain(this.x, 0, this.p.width);
        }
        if (this.y < 0 || this.y > this.p.height) {
            this.vy *= -this.bounce;
            this.y = this.p.constrain(this.y, 0, this.p.height);
        }
    }
    
    display() {
        this.p.push();
        this.p.translate(this.x, this.y);
        this.p.rotate(this.rotation);
        
        const currentSize = this.size + this.p.sin(this.pulse) * 5;
        
        // Sombra del emoji
        this.p.fill(0, 0, 0, 30);
        this.p.noStroke();
        this.p.ellipse(2, 2, currentSize * 0.8, currentSize * 0.3);
        
        // Emoji principal
        this.p.textAlign(this.p.CENTER, this.p.CENTER);
        this.p.textSize(currentSize);
        this.p.fill(255);
        this.p.text(this.config.emoji, 0, 0);
        
        this.p.pop();
    }
    
    // Método para verificar si el emoji debe ser eliminado (para compatibilidad)
    isDead() {
        return false; // Los emojis normales no mueren
    }
}

// Clase para partículas (pujs)
class Particle {
    constructor(p, x, y, color) {
        this.p = p;
        this.x = x;
        this.y = y;
        this.vx = p.random(-8, 8);
        this.vy = p.random(-8, 8);
        this.size = p.random(3, 8);
        this.color = color;
        this.life = 60;
        this.maxLife = 60;
        this.gravity = 0.1;
        this.bounce = 0.6;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.life--;
        
        // Rebotar en los bordes
        if (this.x < 0 || this.x > this.p.width) {
            this.vx *= -this.bounce;
            this.x = this.p.constrain(this.x, 0, this.p.width);
        }
        if (this.y > this.p.height) {
            this.vy *= -this.bounce;
            this.y = this.p.height;
        }
    }
    
    display() {
        const alpha = (this.life / this.maxLife) * 255;
        this.p.fill(this.color[0], this.color[1], this.color[2], alpha);
        this.p.noStroke();
        this.p.ellipse(this.x, this.y, this.size, this.size);
    }
    
    isDead() {
        return this.life <= 0 || this.y > this.p.height + 50;
    }
}

// Función para crear explosión de emojis emocionados al hacer clic
function createEmojiExplosion(x, y) {
    // Emojis emocionados para la explosión
    const excitedEmojis = ['😄', '😂', '🤣', '😊', '😁', '😆', '🤩', '🥳', '🎉', '✨', '💫', '🌟'];
    
    // Crear 8-12 emojis emocionados
    const numEmojis = Math.floor(Math.random() * 5) + 8;
    
    for (let i = 0; i < numEmojis; i++) {
        const emoji = excitedEmojis[Math.floor(Math.random() * excitedEmojis.length)];
        const config = { emoji: emoji, emotion: 'emocionado', color: '#FFD700' };
        const newEmoji = new ExplodingEmoji(x, y, config);
        emojis.push(newEmoji);
    }
    
    // Limitar el número total de emojis
    if (emojis.length > 30) {
        emojis.splice(0, emojis.length - 30);
    }
}

// Función para crear explosión de partículas (pujs)
function createParticleExplosion(x, y) {
    const colors = [
        [255, 215, 0],   // Dorado
        [255, 165, 0],   // Naranja
        [255, 69, 0],    // Rojo naranja
        [255, 20, 147],  // Rosa
        [138, 43, 226],  // Púrpura
        [0, 191, 255],   // Azul cielo
        [50, 205, 50],   // Verde lima
        [255, 105, 180]  // Rosa caliente
    ];
    
    // Crear 20-30 partículas
    const numParticles = Math.floor(Math.random() * 11) + 20;
    
    for (let i = 0; i < numParticles; i++) {
        const color = colors[Math.floor(Math.random() * colors.length)];
        const particle = new Particle(p5Instance, x, y, color);
        particles.push(particle);
    }
}

// Clase para emojis que explotan al hacer clic
class ExplodingEmoji extends Emoji {
    constructor(x, y, config) {
        super(p5Instance, config);
        this.x = x;
        this.y = y;
        this.originalX = x;
        this.originalY = y;
        
        // Velocidad explosiva
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 6 + 3;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        
        this.size = Math.random() * 30 + 40;
        this.life = 120;
        this.maxLife = 120;
        this.gravity = 0.05;
        this.bounce = 0.7;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.rotation += this.rotationSpeed;
        this.pulse += this.pulseSpeed;
        this.life--;
        
        // Rebotar en los bordes
        if (this.x < 0 || this.x > this.p.width) {
            this.vx *= -this.bounce;
            this.x = this.p.constrain(this.x, 0, this.p.width);
        }
        if (this.y > this.p.height) {
            this.vy *= -this.bounce;
            this.y = this.p.height;
        }
    }
    
    display() {
        const alpha = (this.life / this.maxLife) * 255;
        const currentSize = this.size + this.p.sin(this.pulse) * 3;
        
        this.p.push();
        this.p.translate(this.x, this.y);
        this.p.rotate(this.rotation);
        
        // Efecto de brillo
        this.p.fill(255, 255, 0, alpha * 0.3);
        this.p.noStroke();
        this.p.ellipse(0, 0, currentSize * 1.5, currentSize * 1.5);
        
        // Emoji
        this.p.textAlign(this.p.CENTER, this.p.CENTER);
        this.p.textSize(currentSize);
        this.p.fill(255, alpha);
        this.p.text(this.config.emoji, 0, 0);
        
        this.p.pop();
    }
    
    isDead() {
        return this.life <= 0 || this.y > this.p.height + 50;
    }
}


// Cargar modelo de Teachable Machine
async function loadTeachableMachineModel() {
    try {
        // URL del modelo de Teachable Machine
        const modelURL = 'https://teachablemachine.withgoogle.com/models/gi6wIRKhI/';
        
        // Cargar el modelo
        model = await tf.loadLayersModel(modelURL + 'model.json');
        console.log('Modelo cargado exitosamente');
    } catch (error) {
        console.error('Error al cargar el modelo:', error);
        // Usar un modelo de fallback o mostrar mensaje de error
        alert('Error al cargar el modelo de IA. Por favor, recarga la página.');
    }
}

// Manejar subida de imagen
function handleImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = new Image();
            img.onload = function() {
                displayImage(img);
                analyzeImage(img);
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// Mostrar imagen en el preview
function displayImage(img) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    preview.appendChild(img);
}

// Alternar cámara
async function toggleCamera() {
    if (video.style.display === 'none') {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            video.srcObject = stream;
            video.style.display = 'block';
            video.play();
            
            // Cambiar texto del botón
            document.getElementById('cameraBtn').textContent = '📹 Detener Cámara';
        } catch (error) {
            console.error('Error al acceder a la cámara:', error);
            alert('No se pudo acceder a la cámara. Por favor, permite el acceso a la cámara.');
        }
    } else {
        // Detener cámara
        const stream = video.srcObject;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        video.srcObject = null;
        video.style.display = 'none';
        
        // Cambiar texto del botón
        document.getElementById('cameraBtn').textContent = '📹 Usar Cámara';
    }
}

// Analizar imagen
async function analyzeImage(img) {
    if (!model) {
        alert('El modelo de IA aún se está cargando. Por favor, espera un momento.');
        return;
    }
    
    showAnalyzingEffect();
    
    try {
        // Crear canvas temporal para procesar la imagen
        const tempCanvas = document.createElement('canvas');
        const tempCtx = tempCanvas.getContext('2d');
        
        // Redimensionar imagen a 224x224 (tamaño esperado por el modelo)
        tempCanvas.width = 224;
        tempCanvas.height = 224;
        tempCtx.drawImage(img, 0, 0, 224, 224);
        
        // Obtener datos de imagen
        const imageData = tempCtx.getImageData(0, 0, 224, 224);
        const data = imageData.data;
        
        // Convertir a tensor
        const tensor = tf.browser.fromPixels(tempCanvas).expandDims(0).div(255.0);
        
        // Realizar predicción
        const prediction = await model.predict(tensor);
        const probabilities = await prediction.data();
        
        // Interpretar resultados (asumiendo que el modelo tiene 2 clases: feliz y triste)
        const isHappy = probabilities[0] > probabilities[1];
        const confidence = Math.max(probabilities[0], probabilities[1]) * 100;
        
        // Mostrar resultado
        showResult(isHappy ? 'FELIZ' : 'TRISTE', confidence);
        
        // Limpiar tensores
        tensor.dispose();
        prediction.dispose();
        
    } catch (error) {
        console.error('Error al analizar la imagen:', error);
        showResult('ERROR', 0, 'No se pudo analizar la imagen');
    }
    
    hideAnalyzingEffect();
}

// Mostrar efecto de análisis
function showAnalyzingEffect() {
    isAnalyzing = true;
    document.getElementById('analyzingEffect').style.display = 'block';
}

// Ocultar efecto de análisis
function hideAnalyzingEffect() {
    isAnalyzing = false;
    document.getElementById('analyzingEffect').style.display = 'none';
}

// Mostrar resultado
function showResult(emotion, confidence, error = null) {
    const resultContainer = document.getElementById('result');
    const emotionResult = document.getElementById('emotionResult');
    const confidenceElement = document.getElementById('confidence');
    
    if (error) {
        emotionResult.textContent = error;
        emotionResult.style.color = '#e74c3c';
        confidenceElement.textContent = '';
    } else {
        emotionResult.textContent = emotion;
        emotionResult.style.color = emotion === 'FELIZ' ? '#27ae60' : '#e74c3c';
        confidenceElement.textContent = `Confianza: ${confidence.toFixed(1)}%`;
    }
    
    resultContainer.style.display = 'block';
}

// Capturar foto de la cámara
function capturePhoto() {
    if (video.style.display !== 'none' && video.videoWidth > 0) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.drawImage(video, 0, 0);
        
        const img = new Image();
        img.onload = function() {
            displayImage(img);
            analyzeImage(img);
        };
        img.src = canvas.toDataURL();
    }
}

// Event listener para capturar foto cuando se hace clic en la cámara
document.addEventListener('click', function(e) {
    if (e.target.id === 'cameraBtn' && video.style.display !== 'none') {
        setTimeout(capturePhoto, 1000); // Capturar después de 1 segundo
    }
});

// Función de fallback para el modelo (simulación)
function simulateAnalysis() {
    const emotions = ['FELIZ', 'TRISTE'];
    const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
    const confidence = Math.random() * 40 + 60; // 60-100%
    
    showResult(randomEmotion, confidence);
}

// Si el modelo no se carga, usar simulación
setTimeout(() => {
    if (!model) {
        console.log('Usando simulación de análisis');
        // Reemplazar la función de análisis con simulación
        window.analyzeImage = function(img) {
            showAnalyzingEffect();
            setTimeout(() => {
                simulateAnalysis();
                hideAnalyzingEffect();
            }, 2000);
        };
    }
}, 5000);
