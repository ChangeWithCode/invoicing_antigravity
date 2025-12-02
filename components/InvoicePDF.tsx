'use client'

import { Page, Text, View, Document, StyleSheet } from '@react-pdf/renderer'
import { Invoice } from '@/types/invoice'

const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
        padding: 30,
    },
    header: {
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#111827',
        paddingBottom: 10,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#111827',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    label: {
        fontSize: 10,
        color: '#6B7280',
        marginBottom: 2,
    },
    value: {
        fontSize: 12,
        color: '#111827',
    },
    section: {
        marginTop: 20,
        marginBottom: 20,
    },
    table: {
        display: 'flex',
        width: 'auto',
        borderStyle: 'solid',
        borderWidth: 1,
        borderRightWidth: 0,
        borderBottomWidth: 0,
        borderColor: '#E5E7EB',
        marginTop: 20,
    },
    tableRow: {
        margin: 'auto',
        flexDirection: 'row',
    },
    tableCol: {
        width: '25%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#E5E7EB',
    },
    tableColDesc: {
        width: '40%',
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        borderColor: '#E5E7EB',
    },
    tableCellHeader: {
        margin: 5,
        fontSize: 10,
        fontWeight: 'bold',
        color: '#374151',
    },
    tableCell: {
        margin: 5,
        fontSize: 10,
        color: '#111827',
    },
    totalSection: {
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'flex-end',
    },
    totalLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        marginRight: 10,
    },
    totalValue: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#111827',
    },
})

export default function InvoicePDF({ invoice }: { invoice: Invoice }) {
    return (
        <Document>
            <Page size="A4" style={styles.page}>
                <View style={styles.header}>
                    <Text style={styles.title}>INVOICE</Text>
                    <Text style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>
                        #{invoice.id.slice(0, 8).toUpperCase()}
                    </Text>
                </View>

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <View>
                        <Text style={styles.label}>Bill To:</Text>
                        <Text style={styles.value}>{invoice.client?.name}</Text>
                        <Text style={styles.value}>{invoice.client?.email}</Text>
                        <Text style={styles.value}>{invoice.client?.address}</Text>
                    </View>
                    <View>
                        <Text style={styles.label}>Issue Date:</Text>
                        <Text style={styles.value}>{new Date(invoice.issue_date).toLocaleDateString()}</Text>
                        <Text style={styles.label}>Due Date:</Text>
                        <Text style={styles.value}>
                            {invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : 'N/A'}
                        </Text>
                    </View>
                </View>

                <View style={styles.table}>
                    <View style={[styles.tableRow, { backgroundColor: '#F9FAFB' }]}>
                        <View style={styles.tableColDesc}>
                            <Text style={styles.tableCellHeader}>Description</Text>
                        </View>
                        <View style={styles.tableCol}>
                            <Text style={[styles.tableCellHeader, { textAlign: 'right' }]}>Quantity</Text>
                        </View>
                        <View style={styles.tableCol}>
                            <Text style={[styles.tableCellHeader, { textAlign: 'right' }]}>Unit Price</Text>
                        </View>
                        <View style={styles.tableCol}>
                            <Text style={[styles.tableCellHeader, { textAlign: 'right' }]}>Amount</Text>
                        </View>
                    </View>

                    {invoice.items?.map((item) => (
                        <View style={styles.tableRow} key={item.id}>
                            <View style={styles.tableColDesc}>
                                <Text style={styles.tableCell}>{item.description}</Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={[styles.tableCell, { textAlign: 'right' }]}>{item.quantity}</Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={[styles.tableCell, { textAlign: 'right' }]}>
                                    ${item.unit_price.toFixed(2)}
                                </Text>
                            </View>
                            <View style={styles.tableCol}>
                                <Text style={[styles.tableCell, { textAlign: 'right' }]}>
                                    ${item.amount.toFixed(2)}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>

                <View style={styles.totalSection}>
                    <Text style={styles.totalLabel}>Total:</Text>
                    <Text style={styles.totalValue}>${invoice.total_amount.toFixed(2)}</Text>
                </View>
            </Page>
        </Document>
    )
}
