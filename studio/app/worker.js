import {start} from './bake.js';let g=start((m,t)=>postMessage(m,t),f=>setTimeout(f,0));onmessage=e=>g(e.data);
