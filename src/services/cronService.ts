import cron from 'node-cron';
import { getSalesForCurrentMonth } from './saleService';
import { sendSalesReportEmail } from './emailService';

let cronStarted = false;

export async function generateAndSendSalesReport() {
  try {
    const sales = await getSalesForCurrentMonth();
    const recipient = process.env.REPORT_EMAIL || 'admin@ecommerce.com';
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    const currentMonthName = monthNames[new Date().getMonth()];
    
    let totalSalesSum = 0;
    let tableRows = '';

    if (sales.length === 0) {
      tableRows = `
        <tr>
          <td colspan="4" style="padding: 10px; border: 1px solid #ddd; text-align: center; color: #777;">
            No se registraron ventas en este período. / No sales registered in this period.
          </td>
        </tr>
      `;
    } else {
      for (const sale of sales) {
        totalSalesSum += sale.totalAmount;
        const productsList = sale.products
          .map((p: any) => `${p.name} (x${p.quantity}) - $${p.price}`)
          .join('<br>');

        tableRows += `
          <tr>
            <td style="padding: 8px; border: 1px solid #ddd;">${sale._id}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${new Date(sale.date).toLocaleDateString()}</td>
            <td style="padding: 8px; border: 1px solid #ddd;">${productsList}</td>
            <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; text-align: right;">$${sale.totalAmount.toFixed(2)}</td>
          </tr>
        `;
      }
    }

    const reportHtml = `
      <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 800px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px;">
        <h2 style="color: #2e7d32; text-align: center; margin-bottom: 20px;">
          Reporte de Ventas Mensual - ${currentMonthName}
        </h2>
        <p style="font-size: 15px; margin-bottom: 20px;">
          Resumen diario automatizado para las ventas acumuladas del mes de <strong>${currentMonthName} ${new Date().getFullYear()}</strong>.
        </p>
        
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
          <thead>
            <tr style="background-color: #f5f5f5;">
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">ID Venta</th>
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Fecha</th>
              <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Productos</th>
              <th style="padding: 10px; border: 1px solid #ddd; text-align: right;">Monto</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
          <tfoot>
            <tr style="background-color: #e8f5e9; font-weight: bold;">
              <td colspan="3" style="padding: 10px; border: 1px solid #ddd; text-align: right; font-size: 16px;">
                TOTAL ACUMULADO / ACCUMULATED TOTAL:
              </td>
              <td style="padding: 10px; border: 1px solid #ddd; text-align: right; font-size: 16px; color: #2e7d32;">
                $${totalSalesSum.toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>
        
        <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
        <p style="font-size: 11px; color: #888; text-align: center;">
          Este reporte fue generado automáticamente por el servicio de cron job de la E-Commerce.
        </p>
      </div>
    `;

    await sendSalesReportEmail(recipient, reportHtml, currentMonthName);
    console.log(`[Cron Service] Sales report sent to ${recipient}`);
  } catch (error) {
    console.error('Error generating and sending sales report:', error);
  }
}

export function initCronJobs() {
  if (cronStarted) {
    return;
  }
  
  // Schedule to run every day at midnight (0 0 * * *)
  cron.schedule('0 0 * * *', async () => {
    console.log('[Cron Service] Running daily sales report cron job...');
    await generateAndSendSalesReport();
  });

  cronStarted = true;
  console.log('[Cron Service] Daily sales report cron job initialized (running daily at 00:00).');
}
