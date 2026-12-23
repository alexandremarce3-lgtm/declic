import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Crée le PDF puis ouvre le partage du téléphone. Version navigateur : sharePdf.web.ts */
export async function sharePdf(html: string, title: string) {
  const { uri } = await Print.printToFileAsync({ html });
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: title });
}
