/**
 * Sample data for 30 realistic mock customers
 * Covers Indian-style and global names
 * Purchase dates range from 2023 to present
 */

function generateSampleData() {
  const channels = ['email', 'sms', 'whatsapp'];

  // Helper to get a random date between two dates
  function randomDate(start, end) {
    const startMs = new Date(start).getTime();
    const endMs = new Date(end).getTime();
    const randomMs = startMs + Math.random() * (endMs - startMs);
    return new Date(randomMs).toISOString().split('T')[0];
  }

  const now = new Date().toISOString().split('T')[0];

  const customers = [
    {
      name: 'Aarav Sharma',
      email: 'aarav.sharma@gmail.com',
      phone: '+91-9876543210',
      last_purchase_date: randomDate('2024-01-01', now),
      purchase_count: 22,
      total_spend: 7200,
      channel: 'email'
    },
    {
      name: 'Priya Mehta',
      email: 'priya.mehta@outlook.com',
      phone: '+91-9845612345',
      last_purchase_date: randomDate('2024-03-01', now),
      purchase_count: 18,
      total_spend: 5400,
      channel: 'whatsapp'
    },
    {
      name: 'Rohan Verma',
      email: 'rohan.verma@yahoo.com',
      phone: '+91-9712345678',
      last_purchase_date: randomDate('2023-09-01', '2024-01-01'),
      purchase_count: 8,
      total_spend: 1800,
      channel: 'sms'
    },
    {
      name: 'Sneha Iyer',
      email: 'sneha.iyer@gmail.com',
      phone: '+91-9654321098',
      last_purchase_date: randomDate('2024-06-01', now),
      purchase_count: 25,
      total_spend: 8000,
      channel: 'email'
    },
    {
      name: 'Arjun Kapoor',
      email: 'arjun.kapoor@hotmail.com',
      phone: '+91-9887654321',
      last_purchase_date: randomDate('2023-01-01', '2023-06-01'),
      purchase_count: 2,
      total_spend: 350,
      channel: 'sms'
    },
    {
      name: 'Kavya Nair',
      email: 'kavya.nair@gmail.com',
      phone: '+91-9923456789',
      last_purchase_date: randomDate('2024-04-01', now),
      purchase_count: 14,
      total_spend: 3900,
      channel: 'whatsapp'
    },
    {
      name: 'Vikram Singh',
      email: 'vikram.singh@rediffmail.com',
      phone: '+91-9811234567',
      last_purchase_date: randomDate('2023-07-01', '2024-02-01'),
      purchase_count: 5,
      total_spend: 900,
      channel: 'email'
    },
    {
      name: 'Ananya Gupta',
      email: 'ananya.gupta@gmail.com',
      phone: '+91-9765432109',
      last_purchase_date: randomDate('2024-05-01', now),
      purchase_count: 19,
      total_spend: 6100,
      channel: 'email'
    },
    {
      name: 'Rahul Patel',
      email: 'rahul.patel@gmail.com',
      phone: '+91-9834567890',
      last_purchase_date: randomDate('2023-11-01', '2024-03-01'),
      purchase_count: 7,
      total_spend: 1200,
      channel: 'sms'
    },
    {
      name: 'Meera Krishnan',
      email: 'meera.krishnan@outlook.com',
      phone: '+91-9678901234',
      last_purchase_date: randomDate('2023-05-01', '2023-10-01'),
      purchase_count: 3,
      total_spend: 450,
      channel: 'whatsapp'
    },
    {
      name: 'Karthik Reddy',
      email: 'karthik.reddy@gmail.com',
      phone: '+91-9756789012',
      last_purchase_date: randomDate('2024-02-01', now),
      purchase_count: 21,
      total_spend: 7500,
      channel: 'email'
    },
    {
      name: 'Divya Pillai',
      email: 'divya.pillai@yahoo.com',
      phone: '+91-9645678901',
      last_purchase_date: randomDate('2023-08-01', '2024-01-01'),
      purchase_count: 9,
      total_spend: 1650,
      channel: 'sms'
    },
    {
      name: 'Suresh Bhat',
      email: 'suresh.bhat@gmail.com',
      phone: '+91-9890123456',
      last_purchase_date: randomDate('2023-03-01', '2023-08-01'),
      purchase_count: 1,
      total_spend: 150,
      channel: 'email'
    },
    {
      name: 'Neha Joshi',
      email: 'neha.joshi@hotmail.com',
      phone: '+91-9780234567',
      last_purchase_date: randomDate('2024-04-01', now),
      purchase_count: 16,
      total_spend: 4700,
      channel: 'whatsapp'
    },
    {
      name: 'Amit Desai',
      email: 'amit.desai@gmail.com',
      phone: '+91-9867345678',
      last_purchase_date: randomDate('2023-10-01', '2024-03-01'),
      purchase_count: 6,
      total_spend: 1100,
      channel: 'sms'
    },
    {
      name: 'Emily Johnson',
      email: 'emily.johnson@gmail.com',
      phone: '+1-5551234567',
      last_purchase_date: randomDate('2024-05-01', now),
      purchase_count: 23,
      total_spend: 7800,
      channel: 'email'
    },
    {
      name: 'James Mitchell',
      email: 'james.mitchell@outlook.com',
      phone: '+1-5559876543',
      last_purchase_date: randomDate('2023-06-01', '2023-12-01'),
      purchase_count: 4,
      total_spend: 680,
      channel: 'sms'
    },
    {
      name: 'Sophie Williams',
      email: 'sophie.williams@yahoo.com',
      phone: '+44-7700900123',
      last_purchase_date: randomDate('2024-03-01', now),
      purchase_count: 12,
      total_spend: 3200,
      channel: 'email'
    },
    {
      name: 'Chen Wei',
      email: 'chen.wei@gmail.com',
      phone: '+86-13812345678',
      last_purchase_date: randomDate('2023-04-01', '2023-09-01'),
      purchase_count: 2,
      total_spend: 290,
      channel: 'whatsapp'
    },
    {
      name: 'Maria Garcia',
      email: 'maria.garcia@gmail.com',
      phone: '+34-612345678',
      last_purchase_date: randomDate('2024-01-01', now),
      purchase_count: 17,
      total_spend: 5100,
      channel: 'email'
    },
    {
      name: 'Ravi Shankar',
      email: 'ravi.shankar@gmail.com',
      phone: '+91-9901234567',
      last_purchase_date: randomDate('2024-04-01', now),
      purchase_count: 20,
      total_spend: 6800,
      channel: 'whatsapp'
    },
    {
      name: 'Pooja Agarwal',
      email: 'pooja.agarwal@rediffmail.com',
      phone: '+91-9735678901',
      last_purchase_date: randomDate('2023-09-01', '2024-02-01'),
      purchase_count: 10,
      total_spend: 2100,
      channel: 'sms'
    },
    {
      name: 'Sanjay Kulkarni',
      email: 'sanjay.kulkarni@gmail.com',
      phone: '+91-9823456780',
      last_purchase_date: randomDate('2023-02-01', '2023-07-01'),
      purchase_count: 1,
      total_spend: 100,
      channel: 'email'
    },
    {
      name: 'Lakshmi Raman',
      email: 'lakshmi.raman@gmail.com',
      phone: '+91-9667890123',
      last_purchase_date: randomDate('2024-05-15', now),
      purchase_count: 24,
      total_spend: 7900,
      channel: 'whatsapp'
    },
    {
      name: 'Tanvir Ahmed',
      email: 'tanvir.ahmed@yahoo.com',
      phone: '+880-1712345678',
      last_purchase_date: randomDate('2023-11-01', '2024-04-01'),
      purchase_count: 8,
      total_spend: 1400,
      channel: 'sms'
    },
    {
      name: 'Fatima Al-Hassan',
      email: 'fatima.alhassan@gmail.com',
      phone: '+971-501234567',
      last_purchase_date: randomDate('2024-02-01', now),
      purchase_count: 15,
      total_spend: 4200,
      channel: 'email'
    },
    {
      name: 'Yuki Tanaka',
      email: 'yuki.tanaka@outlook.com',
      phone: '+81-9012345678',
      last_purchase_date: randomDate('2023-07-01', '2024-01-01'),
      purchase_count: 6,
      total_spend: 1300,
      channel: 'whatsapp'
    },
    {
      name: 'David Okafor',
      email: 'david.okafor@gmail.com',
      phone: '+234-8012345678',
      last_purchase_date: randomDate('2023-05-01', '2023-10-01'),
      purchase_count: 3,
      total_spend: 520,
      channel: 'sms'
    },
    {
      name: 'Isabela Costa',
      email: 'isabela.costa@gmail.com',
      phone: '+55-11912345678',
      last_purchase_date: randomDate('2024-03-01', now),
      purchase_count: 13,
      total_spend: 3600,
      channel: 'email'
    },
    {
      name: 'Haruto Sato',
      email: 'haruto.sato@yahoo.com',
      phone: '+81-8012345678',
      last_purchase_date: randomDate('2023-03-01', '2023-08-01'),
      purchase_count: 2,
      total_spend: 220,
      channel: 'whatsapp'
    }
  ];

  return customers;
}

module.exports = { generateSampleData };
