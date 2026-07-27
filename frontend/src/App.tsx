import { useState } from 'react';
import * as snarkjs from 'snarkjs';
import axios from 'axios';

function App() {
  const [birthYear, setBirthYear] = useState('');
  const [message, setMessage] = useState('');
  const [proofData, setProofData] = useState<any>(null);

  const handleVerify = async () => {
    setMessage('ZKPの証明を生成中...');
    setProofData(null);
    
    try {
      const currentYear = new Date().getFullYear();

      const { proof, publicSignals } = await snarkjs.groth16.fullProve(
        { birthYear: Number(birthYear), currentYear: currentYear },
        "/age_check.wasm",
        "/age_check_final.zkey"
      );

      setMessage('証明の生成に成功。');
      setProofData(proof);

      const response = await axios.post('/api/verify', {
        proof: proof,
        publicSignals: publicSignals
      });

      setMessage(`結果: ${response.data.message}`);
    } catch (error) {
      console.error(error);
      setMessage('エラー: 条件（20歳以上）を満たしていないか、証明の生成に失敗。');
    }
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      <h2>ZKP 年齢確認システム</h2>
      <div style={{ margin: '20px 0' }}>
        <input
          type="number"
          placeholder="誕生年 (例: 1995)"
          value={birthYear}
          onChange={(e) => setBirthYear(e.target.value)}
          style={{ padding: '10px', fontSize: '16px', width: '150px', marginRight: '10px' }}
        />
        <button 
          onClick={handleVerify} 
          style={{ padding: '10px 20px', fontSize: '16px', cursor: 'pointer' }}
          disabled={!birthYear}
        >
          証明を生成
        </button>
      </div>
      <div style={{ padding: '15px', backgroundColor: '#f5f5f5', borderRadius: '8px', minHeight: '60px' }}>
        <b>ステータス:</b> <br/>
        {message}
      </div>
      {proofData && (
        <div style={{ marginTop: '20px' }}>
          <p><b>生成されたProof (この暗号データだけが送信されます):</b></p>
          <textarea 
            readOnly 
            value={JSON.stringify(proofData, null, 2)}
            style={{ width: '100%', height: '200px', fontSize: '12px', fontFamily: 'monospace' }}
          />
        </div>
      )}
    </div>
  );
}

export default App;