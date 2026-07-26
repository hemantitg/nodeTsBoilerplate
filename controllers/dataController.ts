import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/asyncHandler';

interface DataItem {
  [key: string]: any;
}

export class DataController {
  // Shared state container for in-memory data storage
  private dataStore: DataItem[] = [];

  addData = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    const item: DataItem = req.body;
    this.dataStore.push(item);

    res.status(201).json({
      success: true,
      message: 'Data added successfully',
      data: item
    });
  });

  getData = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    let filteredData = this.dataStore;
    const queryKeys = Object.keys(req.query);

    if (queryKeys.length > 0) {
      filteredData = this.dataStore.filter(item => {
        return queryKeys.every(key => {
          if (item[key] === undefined) return false;
          return String(item[key]).toLowerCase() === String(req.query[key]).toLowerCase();
        });
      });
    }

    res.status(200).json({
      success: true,
      count: filteredData.length,
      data: filteredData
    });
  });
}
