// Configuración de Drive en vivo para Magil Tour.
// Edita SOLO este archivo: pega tu API key y, si creas carpetas nuevas, agrégalas en CARPETAS_POR_SERVICIO.
// Pega aquí tu API key de Google (Drive API), restringida a portalwebempresarial.github.io.
const DRIVE_API_KEY = 'AIzaSyCFQSTCX4zDI6A-byR_8ABkTaXTPVYvVD0';
const DRIVE_ROOT_ID = '1vf_a5l4i7Kyzm7u6sjENvHDtoCJ5GbLp';
// Nombre de la(s) subcarpeta(s) de Drive para cada servicio (deben llamarse igual).
const CARPETAS_POR_SERVICIO = {
    'ponton-exclusivo': ['ponton', 'ponton colectivo'],
    'amanecer-en-el-mar': ['amanecer'],
    'mini-curso-buceo': ['buceo'],
    'combo-buceo-ponton': ['combo buceo ponton'],
    'combo-buceo-parasail': ['combo buceo parasai'],
    'super-combo-4-actividades': ['super combo 4 actividades'],
    'parasail': ['parasai'],
    'chiva': ['chiva'],
    'trensito': ['trensito'],
    'yate-rumba': ['yate rumba'],
    'carrito-electrico': ['carrito electrico'],
    'moto-electrica': ['moto electrica'],
    'mulas': ['mulas'],
    'johnny-cay-acuario': ['Jony Cai', 'Johnny Cay']
};

const drivePuedeLeer = () => DRIVE_API_KEY && !DRIVE_API_KEY.startsWith('PEGA_AQUI');

async function driveBuscar(q, fields) {
    const params = new URLSearchParams({ q, fields, pageSize: '200', key: DRIVE_API_KEY });
    const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params}`);
    if (!res.ok) throw new Error('Drive ' + res.status);
    return (await res.json()).files || [];
}

async function driveTexto(id) {
    const res = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media&key=${DRIVE_API_KEY}`);
    if (!res.ok) throw new Error('Drive ' + res.status);
    return (await res.text()).trim();
}

async function cargarDesdeDrive(slug) {
    const nombres = CARPETAS_POR_SERVICIO[slug] || [];
    const media = [];
    const copys = [];
    for (const nombre of nombres) {
        const carpetas = await driveBuscar(
            `'${DRIVE_ROOT_ID}' in parents and mimeType = 'application/vnd.google-apps.folder' and name = '${nombre}' and trashed = false`,
            'files(id,name)');
        for (const carpeta of carpetas) {
            const hijos = await driveBuscar(`'${carpeta.id}' in parents and trashed = false`, 'files(id,name,mimeType,createdTime)');
            hijos.sort((a, b) => (a.createdTime || '').localeCompare(b.createdTime || ''));
            for (const f of hijos) {
                if (f.mimeType.startsWith('image/')) media.push({ tipo: 'img', id: f.id });
                else if (f.mimeType.startsWith('video/')) media.push({ tipo: 'video', id: f.id });
                else if (f.mimeType === 'text/plain') copys.push(f.id);
            }
        }
    }
    const textos = [];
    for (const id of copys) textos.push(await driveTexto(id));
    return { media, copy: textos.join('\n\n') };
}

