// Google Workspace REST API Integrations

interface SpreadsheetProperties {
  title: string;
}

interface CreateSpreadsheetBody {
  properties: SpreadsheetProperties;
}

// 1. Google Sheets API Helpers
export async function createSpreadsheet(accessToken: string, title: string): Promise<string> {
  const body: CreateSpreadsheetBody = {
    properties: { title }
  };
  const response = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to create Google Sheet');
  }

  const data = await response.json();
  return data.spreadsheetId;
}

export async function initializeSheetColumns(accessToken: string, spreadsheetId: string): Promise<void> {
  const headers = [
    'Registration ID',
    'Date',
    'Time',
    'Full Name',
    'Email Address',
    'Mobile Number',
    'Category',
    'Sub-Category',
    'District',
    'State',
    'Aadhaar/Gov ID',
    'Payment Status',
    'Approval Status',
    'Assigned Slot',
    'Remarks'
  ];

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:O1?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        values: [headers]
      })
    }
  );

  if (!response.ok) {
    throw new Error('Failed to initialize Google Sheet columns');
  }
}

export async function getSheetRecords(accessToken: string, spreadsheetId: string): Promise<any[]> {
  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:O1000`,
    {
      headers: {
        'Authorization': `Bearer ${accessToken}`
      }
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch spreadsheet rows');
  }

  const data = await response.json();
  const rows = data.values;
  if (!rows || rows.length <= 1) return [];

  const headers = rows[0];
  return rows.slice(1).map((row: any[], index: number) => {
    const record: Record<string, any> = { rowIndex: index + 2 }; // Excel-style 1-based index (header is 1)
    headers.forEach((header: string, i: number) => {
      // Map sheet headers to app record keys
      const keyMap: Record<string, string> = {
        'Registration ID': 'registrationId',
        'Date': 'registrationDate',
        'Time': 'registrationTime',
        'Full Name': 'fullName',
        'Email Address': 'email',
        'Mobile Number': 'mobileNumber',
        'Category': 'category',
        'Sub-Category': 'subCategory',
        'District': 'district',
        'State': 'state',
        'Aadhaar/Gov ID': 'aadhaarNumber',
        'Payment Status': 'paymentStatus',
        'Approval Status': 'approvalStatus',
        'Assigned Slot': 'assignedSlot',
        'Remarks': 'remarks'
      };
      const key = keyMap[header] || header;
      record[key] = row[i] || '';
    });
    return record;
  });
}

export async function appendRegistrationToSheet(
  accessToken: string,
  spreadsheetId: string,
  record: any
): Promise<void> {
  const rowData = [
    record.registrationId || '',
    record.registrationDate || new Date().toISOString().split('T')[0],
    record.registrationTime || new Date().toLocaleTimeString(),
    record.fullName || '',
    record.email || '',
    record.mobileNumber || '',
    record.category || '',
    record.subCategory || '',
    record.district || '',
    record.state || '',
    record.aadhaarNumber || '',
    record.paymentStatus || 'paid',
    record.approvalStatus || 'Pending Approval',
    record.assignedSlot || 'Not Assigned',
    record.remarks || 'Google Form Submission'
  ];

  const response = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A1:O1:append?valueInputOption=USER_ENTERED`,
    {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        values: [rowData]
      })
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || 'Failed to append record to Google Sheets');
  }
}

export async function updateRecordInSheet(
  accessToken: string,
  spreadsheetId: string,
  registrationId: string,
  updates: { approvalStatus?: string; assignedSlot?: string; remarks?: string }
): Promise<void> {
  // 1. Fetch current sheet records to identify matching row
  const records = await getSheetRecords(accessToken, spreadsheetId);
  const matched = records.find(r => r.registrationId === registrationId);
  if (!matched || !matched.rowIndex) {
    throw new Error(`Record with Registration ID ${registrationId} not found in sheet`);
  }

  const rowIndex = matched.rowIndex;

  // 2. Fetch full current row to preserve other cell values
  const responseRow = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A${rowIndex}:O${rowIndex}`,
    {
      headers: { 'Authorization': `Bearer ${accessToken}` }
    }
  );

  if (!responseRow.ok) {
    throw new Error(`Failed to fetch row ${rowIndex} to update`);
  }

  const rowData = await responseRow.json();
  const values = rowData.values?.[0] || Array(15).fill('');

  // 3. Apply updates to the correct index in row values
  // Index map:
  // 0: Registration ID, 1: Date, 2: Time, 3: Full Name, 4: Email, 5: Mobile, 6: Category, 7: Sub-Category,
  // 8: District, 9: State, 10: Aadhaar, 11: Payment, 12: Approval Status, 13: Assigned Slot, 14: Remarks
  if (updates.approvalStatus !== undefined) values[12] = updates.approvalStatus;
  if (updates.assignedSlot !== undefined) values[13] = updates.assignedSlot;
  if (updates.remarks !== undefined) values[14] = updates.remarks;

  // 4. PUT updated row back
  const responseUpdate = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A${rowIndex}:O${rowIndex}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        values: [values]
      })
    }
  );

  if (!responseUpdate.ok) {
    throw new Error('Failed to update Google Sheets row');
  }
}

// 2. Gmail REST API Helper
export async function sendGmailNotification(
  accessToken: string,
  to: string,
  subject: string,
  htmlBody: string
): Promise<void> {
  const emailLines = [
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/html; charset=utf-8',
    '',
    htmlBody
  ];

  const emailStr = emailLines.join('\r\n');
  const base64Encoded = btoa(unescape(encodeURIComponent(emailStr)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

  const response = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      raw: base64Encoded
    })
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error?.message || 'Failed to send notification email via Gmail API');
  }
}

// 3. Google Forms API Helpers
export async function createRegistrationForm(accessToken: string, title: string): Promise<{ formId: string; responderUri: string }> {
  // Step A: Create Form Container
  const responseCreate = await fetch('https://forms.googleapis.com/v1/forms', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      info: {
        title: title,
        documentTitle: title
      }
    })
  });

  if (!responseCreate.ok) {
    throw new Error('Failed to create Google Form container');
  }

  const form = await responseCreate.json();
  const formId = form.formId;
  const responderUri = form.responderUri;

  // Step B: Seed with default intake questions
  const questions = [
    {
      createItem: {
        item: {
          title: 'Full Name',
          questionItem: {
            question: {
              required: true,
              textQuestion: {}
            }
          }
        },
        location: { index: 0 }
      }
    },
    {
      createItem: {
        item: {
          title: 'Email Address',
          questionItem: {
            question: {
              required: true,
              textQuestion: {}
            }
          }
        },
        location: { index: 1 }
      }
    },
    {
      createItem: {
        item: {
          title: 'Mobile Number',
          questionItem: {
            question: {
              required: true,
              textQuestion: {}
            }
          }
        },
        location: { index: 2 }
      }
    },
    {
      createItem: {
        item: {
          title: 'Event Category',
          questionItem: {
            question: {
              required: true,
              choiceQuestion: {
                type: 'DROP_DOWN',
                options: [
                  { value: 'Instrumental Speed' },
                  { value: 'Percussion Speed' },
                  { value: 'Vocal Longevity' },
                  { value: 'Creative Innovation' }
                ]
              }
            }
          }
        },
        location: { index: 3 }
      }
    },
    {
      createItem: {
        item: {
          title: 'Sub-Category',
          questionItem: {
            question: {
              required: true,
              textQuestion: {}
            }
          }
        },
        location: { index: 4 }
      }
    },
    {
      createItem: {
        item: {
          title: 'District & State',
          questionItem: {
            question: {
              required: true,
              textQuestion: {}
            }
          }
        },
        location: { index: 5 }
      }
    },
    {
      createItem: {
        item: {
          title: 'Aadhaar / National Gov ID Number',
          questionItem: {
            question: {
              required: true,
              textQuestion: {}
            }
          }
        },
        location: { index: 6 }
      }
    }
  ];

  const responseUpdate = await fetch(`https://forms.googleapis.com/v1/forms/${formId}:batchUpdate`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      requests: questions
    })
  });

  if (!responseUpdate.ok) {
    throw new Error('Failed to add questions to Google Form');
  }

  return { formId, responderUri };
}

export async function getFormResponses(accessToken: string, formId: string): Promise<any[]> {
  const response = await fetch(`https://forms.googleapis.com/v1/forms/${formId}/responses`, {
    headers: {
      'Authorization': `Bearer ${accessToken}`
    }
  });

  if (!response.ok) {
    throw new Error('Failed to retrieve responses from Google Forms');
  }

  const data = await response.json();
  return data.responses || [];
}
