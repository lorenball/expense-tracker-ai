import { Expense } from '@/types/expense'
import { formatCurrency } from './currency'
import { formatDate } from './date'

export async function exportToPDF(expenses: Expense[], filename: string): Promise<void> {
  // Dynamic import keeps jspdf out of the initial bundle
  const jsPDF = (await import('jspdf')).default
  const autoTable = (await import('jspdf-autotable')).default

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

  const total = expenses.reduce((sum, e) => sum + e.amount, 0)
  const dateGenerated = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  // Header block
  doc.setFillColor(79, 70, 229) // indigo-600
  doc.rect(0, 0, 210, 28, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(20)
  doc.setFont('helvetica', 'bold')
  doc.text('Expense Report', 14, 13)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  doc.text(`Generated ${dateGenerated}`, 14, 21)

  // Summary bar
  doc.setFillColor(238, 242, 255) // indigo-50
  doc.rect(0, 28, 210, 16, 'F')
  doc.setTextColor(67, 56, 202) // indigo-700
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text(`${expenses.length} transaction${expenses.length !== 1 ? 's' : ''}`, 14, 38)
  doc.text(`Total: ${formatCurrency(total)}`, 150, 38, { align: 'right' })

  // Table
  const categoryColors: Record<string, [number, number, number]> = {
    Food: [249, 115, 22],
    Transportation: [59, 130, 246],
    Entertainment: [168, 85, 247],
    Shopping: [236, 72, 153],
    Bills: [239, 68, 68],
    Other: [107, 114, 128],
  }

  autoTable(doc, {
    startY: 50,
    head: [['Date', 'Category', 'Amount', 'Description']],
    body: expenses.map((e) => [
      formatDate(e.date),
      e.category,
      formatCurrency(e.amount),
      e.description,
    ]),
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 30, 30],
    },
    alternateRowStyles: {
      fillColor: [249, 250, 251],
    },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 32 },
      2: { cellWidth: 30, halign: 'right' },
      3: { cellWidth: 'auto' },
    },
    didDrawCell: (data) => {
      // Color dot next to category name
      if (data.section === 'body' && data.column.index === 1) {
        const cat = data.cell.raw as string
        const color = categoryColors[cat] ?? [107, 114, 128]
        doc.setFillColor(...color)
        doc.circle(
          data.cell.x + 2.5,
          data.cell.y + data.cell.height / 2,
          1.2,
          'F'
        )
      }
    },
    margin: { left: 14, right: 14 },
  })

  // Footer on each page
  const pageCount = (doc as any).internal.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(150)
    doc.text(
      `ExpenseTracker · Page ${i} of ${pageCount}`,
      105,
      290,
      { align: 'center' }
    )
  }

  doc.save(`${filename}.pdf`)
}
