const express = require('express');
const { spawn } = require('child_process');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.post('/optimasi', (req, res) => {
  const { lowBound } = req.body;

  // PILIH FILE PYTHON
  const script =
    lowBound == 5 ? 'optimasi_low5.py' : 'optimasi_low0.py';

  const python = spawn('python', [script], {
    cwd: __dirname
  });

  let hasil = '';
  let error = '';

  python.stdout.on('data', (data) => {
    hasil += data.toString();
  });

  python.stderr.on('data', (data) => {
    error += data.toString();
  });

  python.on('close', () => {
    if (error) {
      console.error(error);
      return res.status(500).send(error);
    }

    try {
      res.json(JSON.parse(hasil));
    } catch (e) {
      console.error('JSON parse error:', hasil);
      res.status(500).send('Output Python bukan JSON');
    }
  });
});

app.listen(3000, () => {
  console.log('Server backend berjalan di http://localhost:5000');
});