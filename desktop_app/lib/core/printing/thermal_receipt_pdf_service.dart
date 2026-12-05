import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:intl/intl.dart';
import 'package:pdf/pdf.dart';
import 'package:pdf/widgets.dart' as pw;
import 'package:printing/printing.dart';

class ReceiptLineData {
  final String name;
  final int quantity;
  final double unitPrice;
  final String? details;

  const ReceiptLineData({
    required this.name,
    required this.quantity,
    required this.unitPrice,
    this.details,
  });
}

class ThermalReceiptData {
  final String restaurantName;
  final String restaurantAddress;
  final String restaurantPhone;
  final String currencySymbol;
  final String orderNumber;
  final String orderType;
  final String? tableLabel;
  final DateTime createdAt;
  final List<ReceiptLineData> lines;
  final double subtotal;
  final double discountAmount;
  final double vatAmount;
  final double deliveryFee;
  final double totalAmount;
  final String paymentMethod;
  final double? amountTendered;
  final double? changeDue;

  const ThermalReceiptData({
    required this.restaurantName,
    required this.restaurantAddress,
    required this.restaurantPhone,
    required this.currencySymbol,
    required this.orderNumber,
    required this.orderType,
    this.tableLabel,
    required this.createdAt,
    required this.lines,
    required this.subtotal,
    required this.discountAmount,
    required this.vatAmount,
    required this.deliveryFee,
    required this.totalAmount,
    required this.paymentMethod,
    this.amountTendered,
    this.changeDue,
  });
}

class ThermalReceiptPdfService {
  Future<void> printReceipt(ThermalReceiptData data) async {
    final doc = pw.Document();
    final dateFmt = DateFormat('yyyy-MM-dd HH:mm');
    final cur = data.currencySymbol == '৳' ? 'BDT ' : data.currencySymbol;

    doc.addPage(
      pw.Page(
        pageFormat: PdfPageFormat.roll80,
        margin: const pw.EdgeInsets.symmetric(horizontal: 10, vertical: 12),
        build: (context) {
          return pw.Column(
            crossAxisAlignment: pw.CrossAxisAlignment.stretch,
            children: [
              pw.Text(
                data.restaurantName,
                textAlign: pw.TextAlign.center,
                style: pw.TextStyle(
                  fontSize: 13,
                  fontWeight: pw.FontWeight.bold,
                ),
              ),
              pw.SizedBox(height: 2),
              pw.Text(
                data.restaurantAddress,
                textAlign: pw.TextAlign.center,
                style: const pw.TextStyle(fontSize: 8),
              ),
              pw.Text(
                'Tel: ${data.restaurantPhone}',
                textAlign: pw.TextAlign.center,
                style: const pw.TextStyle(fontSize: 8),
              ),
              pw.Divider(thickness: 0.7),
              pw.Row(
                mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                children: [
                  pw.Text(
                    'Order: ${data.orderNumber}',
                    style: pw.TextStyle(
                      fontSize: 8.5,
                      fontWeight: pw.FontWeight.bold,
                    ),
                  ),
                  pw.Text(
                    data.orderType,
                    style: const pw.TextStyle(fontSize: 8.5),
                  ),
                ],
              ),
              if (data.tableLabel != null)
                pw.Text(
                  'Table: ${data.tableLabel}',
                  style: const pw.TextStyle(fontSize: 8.5),
                ),
              pw.Text(
                'Date: ${dateFmt.format(data.createdAt.toLocal())}',
                style: const pw.TextStyle(fontSize: 8),
              ),
              pw.Divider(thickness: 0.7),
              ...data.lines.map((line) {
                final lineTotal = line.unitPrice * line.quantity;
                return pw.Padding(
                  padding: const pw.EdgeInsets.symmetric(vertical: 2),
                  child: pw.Column(
                    crossAxisAlignment: pw.CrossAxisAlignment.start,
                    children: [
                      pw.Row(
                        mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
                        children: [
                          pw.Expanded(
                            child: pw.Text(
                              '${line.quantity}x ${line.name}',
                              style: const pw.TextStyle(fontSize: 8.5),
                            ),
                          ),
                          pw.Text(
                            '$cur${lineTotal.toStringAsFixed(2)}',
                            style: const pw.TextStyle(fontSize: 8.5),
                          ),
                        ],
                      ),
                      if (line.details != null && line.details!.isNotEmpty)
                        pw.Text(
                          '  ${line.details}',
                          style: const pw.TextStyle(fontSize: 7.5),
                        ),
                    ],
                  ),
                );
              }),
              pw.Divider(thickness: 0.7),
              _row('Subtotal', '$cur${data.subtotal.toStringAsFixed(2)}'),
              if (data.discountAmount > 0)
                _row(
                  'Discount',
                  '-$cur${data.discountAmount.toStringAsFixed(2)}',
                ),
              _row('VAT', '$cur${data.vatAmount.toStringAsFixed(2)}'),
              if (data.deliveryFee > 0)
                _row(
                  'Delivery Fee',
                  '$cur${data.deliveryFee.toStringAsFixed(2)}',
                ),
              pw.Divider(thickness: 0.8),
              _row(
                'TOTAL (${data.paymentMethod})',
                '$cur${data.totalAmount.toStringAsFixed(2)}',
                bold: true,
                fontSize: 10,
              ),
              if (data.amountTendered != null) ...[
                pw.SizedBox(height: 2),
                _row(
                  'Tendered',
                  '$cur${data.amountTendered!.toStringAsFixed(2)}',
                ),
              ],
              if (data.changeDue != null)
                _row('Change Due', '$cur${data.changeDue!.toStringAsFixed(2)}'),
              pw.SizedBox(height: 10),
              pw.Text(
                'Thank you for dining with ${data.restaurantName}!',
                textAlign: pw.TextAlign.center,
                style: const pw.TextStyle(fontSize: 8),
              ),
            ],
          );
        },
      ),
    );

    await Printing.layoutPdf(
      name: 'Receipt-${data.orderNumber}',
      onLayout: (format) async => doc.save(),
    );
  }

  pw.Widget _row(
    String label,
    String value, {
    bool bold = false,
    double fontSize = 8.5,
  }) {
    final style = pw.TextStyle(
      fontSize: fontSize,
      fontWeight: bold ? pw.FontWeight.bold : pw.FontWeight.normal,
    );
    return pw.Row(
      mainAxisAlignment: pw.MainAxisAlignment.spaceBetween,
      children: [
        pw.Text(label, style: style),
        pw.Text(value, style: style),
      ],
    );
  }
}

final thermalReceiptServiceProvider = Provider<ThermalReceiptPdfService>((ref) {
  return ThermalReceiptPdfService();
});
