// En iPhone se abre la hoja de compartir (Guardar en Archivos); en computador descarga
export async function compartir(blob, nombre) {
  const file = new File([blob], nombre, { type: blob.type })
  if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file] }) } catch (e) { if (e.name === 'AbortError') return }
  }
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = nombre
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 10000)
}

export async function crearLibro(recuerdos) {
  const { jsPDF } = await import('jspdf')
  const pdf = new jsPDF()
  const limpio = (t) => (t || '').replace(/[^\n\x20-\xFF]/g, '')
  pdf.setFontSize(28)
  pdf.text('Nuestro libro', 105, 140, { align: 'center' })
  for (const r of [...recuerdos].reverse()) {
    pdf.addPage()
    pdf.setFontSize(18)
    pdf.text(pdf.splitTextToSize(limpio(r.titulo), 180), 15, 20)
    pdf.setFontSize(11)
    pdf.text(r.fecha, 15, 34)
    let y = 40
    for (const foto of r.fotos ?? (r.foto ? [r.foto] : [])) {
      const { width, height } = pdf.getImageProperties(foto)
      const k = Math.min(180 / width, 110 / height)
      if (y + height * k > 285) { pdf.addPage(); y = 15 }
      pdf.addImage(foto, 'JPEG', 15, y, width * k, height * k)
      y += height * k + 6
    }
    for (const linea of pdf.splitTextToSize(limpio(r.nota), 180)) {
      if (y > 285) { pdf.addPage(); y = 15 }
      pdf.text(linea, 15, y)
      y += 6
    }
  }
  return pdf.output('blob')
}
