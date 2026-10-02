import * as XLSX from 'xlsx'

const buildTimestamp = () => {
    const now = new Date()
    const pad = (value) => String(value).padStart(2, '0')

    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}_${pad(now.getHours())}h${pad(now.getMinutes())}m`
}

export const exportRowsToExcel = ({ rows = [], columns = [], fileName = 'export', sheetName = 'Data' }) => {
    if (!rows.length) return false

    const normalizedRows = rows.map((row) => {
        const data = {}

        columns.forEach((column) => {
            const value = typeof column.value === 'function'
                ? column.value(row)
                : row[column.key]
            data[column.header] = value ?? ''
        })

        return data
    })

    const workbook = XLSX.utils.book_new()
    const worksheet = XLSX.utils.json_to_sheet(normalizedRows)

    XLSX.utils.book_append_sheet(workbook, worksheet, sheetName)
    XLSX.writeFile(workbook, `${fileName}_${buildTimestamp()}.xlsx`)

    return true
}
