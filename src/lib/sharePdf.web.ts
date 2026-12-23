/**
 * Dans un navigateur : ouvre l'impression, qui propose « Enregistrer en PDF ».
 * L'accord est ajouté à la page, visible seulement à l'impression, puis retiré.
 */
export async function sharePdf(html: string, title: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const sheet = document.createElement('div');
  sheet.id = 'accord-imprime';
  sheet.innerHTML = doc.body.innerHTML;

  const style = document.createElement('style');
  const rules = (doc.querySelector('style')?.textContent ?? '').replace(/\bbody \{/, '#accord-imprime {');
  style.textContent = `
    @media screen { #accord-imprime { display: none; } }
    @media print {
      html, body { height: auto !important; overflow: visible !important; background: #fff !important; }
      body > *:not(#accord-imprime) { display: none !important; }
      ${rules}
    }`;

  const before = document.title;
  const clean = () => {
    sheet.remove();
    style.remove();
    document.title = before;
    window.removeEventListener('afterprint', clean);
  };
  document.head.append(style);
  document.body.append(sheet);
  document.title = title; // devient le nom du fichier proposé
  window.addEventListener('afterprint', clean);
  window.print();
}
