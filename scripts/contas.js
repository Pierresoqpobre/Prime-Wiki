// utilitário simples de "vetor" para validação administrativa
// Este arquivo fornece uma validação determinística baseada em códigos de caracteres
// (vetor de inteiros) para detectar credenciais administrativas no cliente.

(function () {
    'use strict';

    const VEC_LEN = 64;
    // Vetor gerado para a string "primer_adm:cachorres123" (códigos ASCII, padding 0)
    const ADMIN_VECTOR = (function () {
        const base = 'primer_adm:cachorres123';
        const v = new Array(VEC_LEN).fill(0);
        for (let i = 0; i < Math.min(base.length, VEC_LEN); i++) v[i] = base.charCodeAt(i);
        return v;
    })();

    function stringToVector(s) {
        const v = new Array(VEC_LEN).fill(0);
        for (let i = 0; i < Math.min(s.length, VEC_LEN); i++) v[i] = s.charCodeAt(i);
        return v;
    }

    function vectorsEqual(a, b) {
        if (!a || !b || a.length !== b.length) return false;
        for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
        return true;
    }

    function validateAdminVector(nome, senha) {
        if (!nome || !senha) return false;
        const combined = `${nome}:${senha}`;
        const vec = stringToVector(combined);
        return vectorsEqual(vec, ADMIN_VECTOR);
    }

    // Expor na namespace global "contas"
    window.contas = {
        validateAdminVector,
        // expor funções auxiliares para debug/uso opcional
        _stringToVector: stringToVector,
        _adminVector: ADMIN_VECTOR
    };
})();
