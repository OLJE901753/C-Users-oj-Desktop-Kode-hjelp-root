import { Controller, Post, Body } from '@nestjs/common';
import axios from 'axios';

@Controller('vision')
export class VisionController {
  @Post('predict')
  async predict(@Body() payload: any) {
    const resp = await axios.post(
      process.env.VISION_URL || 'http://localhost:7001/predict',
      payload,
    );
    return resp.data;
  }
}
