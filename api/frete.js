module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ message: 'Método não permitido.' });
  const token = process.env.SUPERFRETE_TOKEN;
  if (!token) return res.status(503).json({ message: 'Integração SuperFrete aguardando configuração do token de produção.' });
  const cep = String(req.body?.cep || '').replace(/\D/g, '');
  if (cep.length !== 8) return res.status(400).json({ message: 'CEP de destino inválido.' });
  try {
    const sf = await fetch('https://api.superfrete.com/api/v0/calculator', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'User-Agent': 'Pratear 2.0 (pratear_oficial)',
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: { postal_code: '72975000' },
        to: { postal_code: cep },
        services: '1,2,17,3,33',
        options: { own_hand: false, receipt: false, insurance_value: 0, use_insurance_value: false },
        package: { height: 4, width: 11, length: 16, weight: 0.3 }
      })
    });
    const data = await sf.json();
    if (!sf.ok) return res.status(sf.status).json({ message: data?.message || 'A SuperFrete não retornou uma cotação.' });
    return res.status(200).json(data);
  } catch (error) {
    return res.status(502).json({ message: 'Não foi possível consultar a SuperFrete neste momento.' });
  }
};
