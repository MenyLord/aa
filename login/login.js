// Configuración de Firebase
const firebaseConfig = {
    apiKey: "AIzaSyABPtL7mA_Jwmw2sLoDef2GtsdDDv-obhg",
    authDomain: "mapon2020-158a5.firebaseapp.com",
    databaseURL: "https://mapon2020-158a5-default-rtdb.firebaseio.com",
    projectId: "mapon2020-158a5",
    storageBucket: "mapon2020-158a5.appspot.com",
    messagingSenderId: "1003726385126",
    appId: "1:1003726385126:web:851b644ed253b3476a7027",
    measurementId: "G-Y4HRSLV0LF"
};

// Inicialización condicional y manejo de errores
let auth, database;

try {
    if (firebase.apps.length === 0) {
        firebase.initializeApp(firebaseConfig);
    }

    auth = firebase.auth();
    database = firebase.database();
    console.log("Firebase inicializado correctamente");
    
} catch (error) {
    console.error("Error al inicializar Firebase:", error);
    throw error;
}

// Controlador del formulario de registro
document.getElementById('myForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitBtn');
    try {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<div class="spinner"></div> Procesando...';

        // Obtener valores del formulario
        const email = document.getElementById('femail').value.trim();
        const password = document.getElementById('fpass').value.trim();
        const username = document.getElementById('username').value.trim();

        // Validaciones
        if (!username || username.length < 3) {
            throw new Error('Nombre de usuario mínimo 3 caracteres');
        }
        
        if (!/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/.test(email)) {
            throw new Error('Formato de email inválido');
        }
        
        if (password.length < 6 || !/[A-Z]/.test(password) || !/\d/.test(password)) {
            throw new Error('La contraseña debe tener al menos 6 caracteres, una mayúscula y un número');
        }

        // Crear usuario y guardar datos
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        await userCredential.user.sendEmailVerification();
        
        await database.ref(`users/${userCredential.user.uid}`).set({
            username: username,
            email: email.toLowerCase(),
            email_verified: false,
            created_at: firebase.database.ServerValue.TIMESTAMP,
            last_login: firebase.database.ServerValue.TIMESTAMP
        });


window.location.href = '/login/index.html'; 

} catch (error) {
    if (error.code === 'auth/email-already-in-use') {
        window.location.href = '/login/index.html?error=user_exists'; 
        return;
    }


        const errorMessages = {
            'auth/network-request-failed': 'Error de conexión a internet',
            'auth/too-many-requests': 'Demasiados intentos. Intenta más tarde',
            'auth/operation-not-allowed': 'Registro deshabilitado',
            'auth/invalid-api-key': 'Configuración de Firebase incorrecta'
        };
        
        alert(errorMessages[error.code] || `Error: ${error.message}`);
        console.error('Detalle técnico:', error);
        
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span class="c-form__nextIcon"></span>';
    }
});